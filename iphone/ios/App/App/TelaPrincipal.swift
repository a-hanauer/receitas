import Capacitor
import UIKit

class TelaPrincipal: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ReceitasPlugin())
        // Sem clarão branco ao abrir no modo escuro.
        let fundo = UIColor(named: "Fundo")
        view.backgroundColor = fundo
        webView?.isOpaque = false
        webView?.backgroundColor = fundo
        webView?.scrollView.backgroundColor = fundo
        #if DEBUG
        rodarTeste()
        #endif
    }

    #if DEBUG
    /// Só na versão de desenvolvimento: roda o JavaScript da variável TESTE_JS e escreve o resultado no console.
    private func rodarTeste() {
        guard let js = ProcessInfo.processInfo.environment["TESTE_JS"] else { return }
        quandoAbrir { [weak self] in
            let inicio = "window.__fim = null; (async()=>{ \(js) })().then(v=>{ window.__fim = 'ok: ' + v }, e=>{ window.__fim = 'erro: ' + e }); 0"
            self?.webView?.evaluateJavaScript(inicio) { _, erro in
                if let erro { NSLog("TESTE erro: %@", String(describing: erro)) } else { self?.esperaTeste() }
            }
        }
    }

    private func quandoAbrir(_ faz: @escaping () -> Void) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in
            self?.webView?.evaluateJavaScript("!!(window.NATIVO && document.readyState === 'complete' && document.querySelector('#app *'))") { valor, _ in
                if valor as? Bool == true { faz() } else { self?.quandoAbrir(faz) }
            }
        }
    }

    private func esperaTeste() {
        webView?.evaluateJavaScript("window.__fim") { [weak self] valor, _ in
            if let texto = valor as? String { NSLog("TESTE %@", texto); return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self?.esperaTeste() }
        }
    }
    #endif
}
