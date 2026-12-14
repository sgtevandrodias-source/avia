package expo.modules.aviaatualizacao

import android.app.Activity
import com.google.android.play.core.appupdate.AppUpdateManager
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Atualização dentro do app pelo Google Play (fluxo FLEXÍVEL).
 *
 * - verificar(): diz se há versão nova na loja e se uma já foi baixada.
 * - iniciar(): abre a janela do Google para baixar em segundo plano.
 * - concluir(): instala o que já foi baixado (reinicia o app). Só é chamado
 *   quando a pessoa toca em "Reiniciar"; este módulo nunca reinicia sozinho.
 * - evento "aoMudarEstado": baixando, baixada, instalada, falhou ou recusada.
 *
 * Nada aqui pode derrubar o app: todo erro vira rejeição da promessa, e o
 * lado do JavaScript ignora (por exemplo, num APK que não veio da Play Store).
 */
class AviaAtualizacaoModule : Module() {
  private var gerenciador: AppUpdateManager? = null
  private var ouvinteRegistrado = false

  private val ouvinte = InstallStateUpdatedListener { estado ->
    val nome = when (estado.installStatus()) {
      InstallStatus.PENDING, InstallStatus.DOWNLOADING -> "baixando"
      InstallStatus.DOWNLOADED -> "baixada"
      InstallStatus.INSTALLED -> "instalada"
      InstallStatus.FAILED -> "falhou"
      InstallStatus.CANCELED -> "recusada"
      else -> null
    }
    if (nome != null) {
      sendEvent(
        EVENTO,
        mapOf(
          "estado" to nome,
          "baixados" to estado.bytesDownloaded().toDouble(),
          "total" to estado.totalBytesToDownload().toDouble(),
        ),
      )
    }
  }

  private fun obterGerenciador(): AppUpdateManager {
    gerenciador?.let { return it }
    val contexto = appContext.reactContext ?: throw CodedException("Contexto do app indisponível")
    val novo = AppUpdateManagerFactory.create(contexto)
    gerenciador = novo
    return novo
  }

  private fun registrarOuvinte(g: AppUpdateManager) {
    if (!ouvinteRegistrado) {
      g.registerListener(ouvinte)
      ouvinteRegistrado = true
    }
  }

  override fun definition() = ModuleDefinition {
    Name("AviaAtualizacao")

    Events(EVENTO)

    AsyncFunction("verificar") { promise: Promise ->
      try {
        val g = obterGerenciador()
        g.appUpdateInfo
          .addOnSuccessListener { info ->
            // Uma atualização baixada antes (e ainda não instalada) também
            // conta: o app pode ter sido fechado no meio.
            val baixada = info.installStatus() == InstallStatus.DOWNLOADED
            if (baixada) registrarOuvinte(g)
            promise.resolve(
              mapOf(
                "disponivel" to (info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE),
                "flexivelPermitido" to info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE),
                "baixada" to baixada,
                "versaoLoja" to info.availableVersionCode(),
              ),
            )
          }
          .addOnFailureListener { erro ->
            promise.reject(CodedException("Não foi possível verificar: ${erro.message}", erro))
          }
      } catch (erro: Exception) {
        promise.reject(CodedException("Não foi possível verificar: ${erro.message}", erro))
      }
    }

    AsyncFunction("iniciar") { promise: Promise ->
      try {
        val g = obterGerenciador()
        g.appUpdateInfo
          .addOnSuccessListener { info ->
            val atividade = appContext.currentActivity
            val pode = info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE &&
              info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)
            if (!pode || atividade == null) {
              promise.resolve(false)
              return@addOnSuccessListener
            }
            try {
              registrarOuvinte(g)
              g.startUpdateFlowForResult(
                info,
                atividade,
                AppUpdateOptions.defaultOptions(AppUpdateType.FLEXIBLE),
                CODIGO_PEDIDO,
              )
              promise.resolve(true)
            } catch (erro: Exception) {
              promise.reject(CodedException("Não foi possível iniciar: ${erro.message}", erro))
            }
          }
          .addOnFailureListener { erro ->
            promise.reject(CodedException("Não foi possível iniciar: ${erro.message}", erro))
          }
      } catch (erro: Exception) {
        promise.reject(CodedException("Não foi possível iniciar: ${erro.message}", erro))
      }
    }

    AsyncFunction("concluir") { promise: Promise ->
      try {
        obterGerenciador().completeUpdate()
          .addOnSuccessListener { promise.resolve(true) }
          .addOnFailureListener { erro ->
            promise.reject(CodedException("Não foi possível instalar: ${erro.message}", erro))
          }
      } catch (erro: Exception) {
        promise.reject(CodedException("Não foi possível instalar: ${erro.message}", erro))
      }
    }

    // Resposta da janela do Google: se a pessoa recusou ali, avisa o JS.
    OnActivityResult { _, (codigo, resultado, _) ->
      if (codigo == CODIGO_PEDIDO && resultado != Activity.RESULT_OK) {
        sendEvent(EVENTO, mapOf("estado" to "recusada", "baixados" to 0.0, "total" to 0.0))
      }
    }

    OnDestroy {
      if (ouvinteRegistrado) {
        gerenciador?.unregisterListener(ouvinte)
        ouvinteRegistrado = false
      }
    }
  }

  companion object {
    private const val EVENTO = "aoMudarEstado"
    private const val CODIGO_PEDIDO = 4721
  }
}
