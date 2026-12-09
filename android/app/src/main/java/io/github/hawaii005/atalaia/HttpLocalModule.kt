package io.github.hawaii005.atalaia

import android.net.Uri
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.ReadableMap
import java.io.File
import java.io.FileInputStream
import java.io.InputStream
import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID
import java.util.concurrent.Executors

/**
 * HTTP em claro sem seguir redireccionamentos. Existe porque o `fetch` do
 * React Native é `whatwg-fetch` sobre o XHR nativo, que ignora
 * `redirect: 'manual'` e seguia um 302 para qualquer host — inclusive fora
 * da rede privada. Aqui o salto é decidido em JS (`httpLocal.ts`): devolvemos
 * o 3xx e a localização, sem a seguir.
 *
 * `pedir` é o pedido genérico (método, cabeçalhos, corpo de texto ou
 * multipart com ficheiros lidos por streaming, para o upload de G-code não
 * passar pela ponte). A resposta volta como texto.
 */
class HttpLocalModule(private val contexto: ReactApplicationContext) :
    ReactContextBaseJavaModule(contexto) {

  override fun getName(): String = "HttpLocal"

  private val executor = Executors.newCachedThreadPool()

  @ReactMethod
  fun pedirJson(url: String, tempoLimiteMs: Double, promessa: Promise) {
    executar(url, "GET", null, null, null, tempoLimiteMs, promessa)
  }

  @ReactMethod
  fun pedir(
      url: String,
      metodo: String,
      cabecalhos: ReadableMap?,
      corpoTexto: String?,
      partes: ReadableArray?,
      tempoLimiteMs: Double,
      promessa: Promise
  ) {
    executar(url, metodo, cabecalhos, corpoTexto, partes, tempoLimiteMs, promessa)
  }

  private fun executar(
      url: String,
      metodo: String,
      cabecalhos: ReadableMap?,
      corpoTexto: String?,
      partes: ReadableArray?,
      tempoLimiteMs: Double,
      promessa: Promise
  ) {
    executor.execute {
      var ligacao: HttpURLConnection? = null
      try {
        val limite = if (tempoLimiteMs > 0) tempoLimiteMs.toInt() else 0
        ligacao = (URL(url).openConnection() as HttpURLConnection).apply {
          requestMethod = metodo
          instanceFollowRedirects = false
          connectTimeout = limite
          readTimeout = limite
          setRequestProperty("Accept", "application/json, text/plain, */*")
          cabecalhos?.let { mapa ->
            val iterador = mapa.keySetIterator()
            while (iterador.hasNextKey()) {
              val nome = iterador.nextKey()
              mapa.getString(nome)?.let { setRequestProperty(nome, it) }
            }
          }
        }

        if (partes != null) {
          escreverMultipart(ligacao, partes)
        } else if (corpoTexto != null) {
          val bytes = corpoTexto.toByteArray(Charsets.UTF_8)
          ligacao.doOutput = true
          ligacao.setFixedLengthStreamingMode(bytes.size)
          ligacao.outputStream.use { it.write(bytes) }
        }

        val estado = ligacao.responseCode
        val resultado = Arguments.createMap()
        resultado.putInt("status", estado)
        resultado.putString("location", ligacao.getHeaderField("Location"))
        val cabecalhosResposta = Arguments.createMap()
        ligacao.headerFields.forEach { (nome, valores) ->
          if (nome != null && valores.isNotEmpty()) {
            cabecalhosResposta.putString(nome.lowercase(), valores.joinToString(", "))
          }
        }
        resultado.putMap("headers", cabecalhosResposta)
        if (estado !in 300..399) {
          val corpo =
              (if (estado in 200..299) ligacao.inputStream else ligacao.errorStream)
                  ?.bufferedReader(Charsets.UTF_8)?.use { it.readText() } ?: ""
          resultado.putString("body", corpo)
        }
        promessa.resolve(resultado)
      } catch (e: Exception) {
        promessa.reject("rede_falhou", e.message, e)
      } finally {
        ligacao?.disconnect()
      }
    }
  }

  private fun escreverMultipart(ligacao: HttpURLConnection, partes: ReadableArray) {
    val fronteira = "atalaia-${UUID.randomUUID()}"
    ligacao.doOutput = true
    ligacao.setChunkedStreamingMode(8192)
    ligacao.setRequestProperty("Content-Type", "multipart/form-data; boundary=$fronteira")
    ligacao.outputStream.use { saida ->
      for (i in 0 until partes.size()) {
        val parte = partes.getMap(i) ?: continue
        val nome = parte.getString("nome") ?: continue
        val uri = if (parte.hasKey("uri")) parte.getString("uri") else null
        saida.escrever("--$fronteira\r\n")
        if (uri == null) {
          val valor = if (parte.hasKey("valor")) parte.getString("valor") ?: "" else ""
          saida.escrever("Content-Disposition: form-data; name=\"${escapar(nome)}\"\r\n\r\n")
          saida.escrever(valor)
          saida.escrever("\r\n")
        } else {
          val nomeFicheiro =
              (if (parte.hasKey("nomeFicheiro")) parte.getString("nomeFicheiro") else null)
                  ?: "ficheiro"
          val tipo =
              (if (parte.hasKey("tipo")) parte.getString("tipo") else null)
                  ?: "application/octet-stream"
          saida.escrever(
              "Content-Disposition: form-data; name=\"${escapar(nome)}\"; " +
                  "filename=\"${escapar(nomeFicheiro)}\"\r\n"
          )
          saida.escrever("Content-Type: $tipo\r\n\r\n")
          abrirFicheiro(uri).use { entrada -> entrada.copyTo(saida, 8192) }
          saida.escrever("\r\n")
        }
      }
      saida.escrever("--$fronteira--\r\n")
    }
  }

  private fun abrirFicheiro(uri: String): InputStream {
    val analisado = Uri.parse(uri)
    return when (analisado.scheme) {
      "content" ->
          contexto.contentResolver.openInputStream(analisado)
              ?: throw IllegalStateException("ficheiro_ilegivel")
      "file" -> FileInputStream(File(analisado.path ?: uri.removePrefix("file://")))
      else -> FileInputStream(File(uri))
    }
  }

  private fun escapar(texto: String): String =
      texto.replace("\\", "\\\\").replace("\"", "\\\"").replace("\r", "").replace("\n", "")

  private fun OutputStream.escrever(texto: String) {
    write(texto.toByteArray(Charsets.UTF_8))
  }
}

class HttpLocalPackage : com.facebook.react.ReactPackage {
  override fun createNativeModules(contexto: ReactApplicationContext) =
      listOf<com.facebook.react.bridge.NativeModule>(HttpLocalModule(contexto))

  override fun createViewManagers(contexto: ReactApplicationContext) =
      emptyList<com.facebook.react.uimanager.ViewManager<*, *>>()
}
