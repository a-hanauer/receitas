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
        DispatchQueue.main.asyncAfter(deadline: .now() + 4) { [weak self] in
            self?.webView?.callAsyncJavaScript(js, in: nil, in: .page) { resultado in
                switch resultado {
                case .success(let valor): NSLog("TESTE ok: %@", String(describing: valor))
                case .failure(let erro): NSLog("TESTE erro: %@", String(describing: erro))
                }
            }
        }
    }
    #endif
}
