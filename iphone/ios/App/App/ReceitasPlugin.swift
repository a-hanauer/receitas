import AlarmKit
import Capacitor
import SwiftUI
import UIKit
import UserNotifications

/// O que o app web não consegue fazer sozinho no iPhone: alarme com a tela bloqueada, dados em
/// arquivo, tela acesa, vibração e compartilhar. O lado web desta ponte é o nativo.js.
@objc(ReceitasPlugin)
class ReceitasPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "ReceitasPlugin"
    let jsName = "Receitas"
    let pluginMethods: [CAPPluginMethod] = [
        "lerEstado", "salvarEstado", "salvarFoto", "lerFoto", "apagarFoto", "apagarFotos",
        "marcarAlarme", "cancelarAlarme", "abrirAjustes", "manterTela", "vibrar", "compartilhar",
        "barras", "antesDeEntrar", "entrar", "escolher",
        "controles", "focar", "figura", "aviso", "tema", "folhaPrepara", "folhaCancela", "folhaAbre", "folhaMuda", "folhaFecha"
    ].map { CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise) }

    // MARK: Navegação

    private func navegacao(_ call: CAPPluginCall, _ faz: @escaping (Navegacao) -> Void) {
        DispatchQueue.main.async {
            guard let tela = Navegacao.atual else { return call.reject("Sem barras") }
            faz(tela)
        }
    }

    @objc func barras(_ call: CAPPluginCall) {
        let tela = Tela(call.jsObjectRepresentation as [String: Any])
        navegacao(call) { $0.mostra(tela); call.resolve() }
    }

    @objc func antesDeEntrar(_ call: CAPPluginCall) { navegacao(call) { $0.antesDeEntrar(); call.resolve() } }
    @objc func entrar(_ call: CAPPluginCall) { navegacao(call) { $0.entra(call.getString("modo") ?? "lado"); call.resolve() } }

    @objc func controles(_ call: CAPPluginCall) {
        let lista = ((call.jsObjectRepresentation as [String: Any])["lista"] as? [Any] ?? []).compactMap { Controle($0) }
        navegacao(call) { $0.controles.mostra(lista); call.resolve() }
    }

    @objc func tema(_ call: CAPPluginCall) {
        let modo = call.getString("modo") ?? "sistema"
        navegacao(call) { $0.muda(tema: modo); call.resolve() }
    }

    @objc func aviso(_ call: CAPPluginCall) {
        let texto = call.getString("texto") ?? "", acao = call.getString("acao") ?? "", naFolha = call.getBool("folha") ?? false
        navegacao(call) { $0.avisa(texto, acao: acao, naFolha: naFolha); call.resolve() }
    }

    @objc func focar(_ call: CAPPluginCall) { navegacao(call) { $0.controles.foca(call.getString("id") ?? ""); call.resolve() } }

    @objc func figura(_ call: CAPPluginCall) {
        let imagem = call.getString("dados").flatMap { Data(base64Encoded: $0) }.flatMap { UIImage(data: $0) }
        navegacao(call) { $0.figura(imagem); call.resolve() }
    }

    @objc func folhaPrepara(_ call: CAPPluginCall) { navegacao(call) { $0.preparaFolha(); call.resolve() } }
    @objc func folhaCancela(_ call: CAPPluginCall) { navegacao(call) { $0.cancelaFolha(); call.resolve() } }
    @objc func folhaFecha(_ call: CAPPluginCall) { navegacao(call) { $0.fechaFolha(); call.resolve() } }
    @objc func folhaAbre(_ call: CAPPluginCall) {
        let d = DadosDaFolha(call.jsObjectRepresentation as [String: Any])
        navegacao(call) { $0.abreFolha(d); call.resolve() }
    }
    @objc func folhaMuda(_ call: CAPPluginCall) {
        let d = DadosDaFolha(call.jsObjectRepresentation as [String: Any])
        navegacao(call) { $0.mudaFolha(d); call.resolve() }
    }

    @objc func escolher(_ call: CAPPluginCall) {
        let pedido = Escolha(call.jsObjectRepresentation as [String: Any])
        navegacao(call) { $0.escolher(pedido) { call.resolve(["opcao": $0]) } }
    }

    private let fila = DispatchQueue(label: "receitas.arquivos")

    // MARK: Dados e fotos

    /// Application Support não é apagado pelo sistema e entra no backup do iPhone.
    private func pasta(_ nome: String? = nil) throws -> URL {
        var url = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        if let nome { url.appendPathComponent(nome, isDirectory: true) }
        try FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    private func arquivoFoto(_ id: String) throws -> URL {
        guard !id.isEmpty, id.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber) }) else { throw CocoaError(.fileNoSuchFile) }
        return try pasta("fotos").appendingPathComponent(id + ".jpg")
    }

    private func responde(_ call: CAPPluginCall, _ trabalho: @escaping () throws -> [String: Any]) {
        fila.async {
            do { call.resolve(try trabalho()) } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func lerEstado(_ call: CAPPluginCall) {
        responde(call) {
            let dados = try? Data(contentsOf: self.pasta().appendingPathComponent("dados.json"))
            var resposta: [String: Any] = ["alarme": Alarmes.estado]
            if let dados, let json = String(data: dados, encoding: .utf8) { resposta["json"] = json }
            return resposta
        }
    }

    @objc func salvarEstado(_ call: CAPPluginCall) {
        guard let json = call.getString("json") else { return call.reject("Sem dados") }
        responde(call) {
            try Data(json.utf8).write(to: self.pasta().appendingPathComponent("dados.json"), options: .atomic)
            return [:]
        }
    }

    @objc func salvarFoto(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), let texto = call.getString("dados"), let dados = Data(base64Encoded: texto) else { return call.reject("Foto inválida") }
        responde(call) { try dados.write(to: self.arquivoFoto(id), options: .atomic); return [:] }
    }

    @objc func lerFoto(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        responde(call) {
            guard let dados = try? Data(contentsOf: self.arquivoFoto(id)) else { return [:] }
            return ["dados": dados.base64EncodedString()]
        }
    }

    @objc func apagarFoto(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        responde(call) { try? FileManager.default.removeItem(at: self.arquivoFoto(id)); return [:] }
    }

    @objc func apagarFotos(_ call: CAPPluginCall) {
        responde(call) { try FileManager.default.removeItem(at: self.pasta("fotos")); return [:] }
    }

    // MARK: Alarme

    @objc func marcarAlarme(_ call: CAPPluginCall) {
        guard let chave = call.getString("chave"), let fim = call.getDouble("fim") else { return call.reject("Alarme inválido") }
        let titulo = call.getString("titulo") ?? "Tempo encerrado"
        Task {
            do {
                let tipo = try await Alarmes.unico.marcar(chave, para: Date(timeIntervalSince1970: fim / 1000), titulo: titulo)
                call.resolve(["tipo": tipo])
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func cancelarAlarme(_ call: CAPPluginCall) {
        guard let chave = call.getString("chave") else { return call.reject("Alarme inválido") }
        Task { await Alarmes.unico.cancelar(chave); call.resolve() }
    }

    @objc func abrirAjustes(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
            call.resolve()
        }
    }

    // MARK: Aparelho

    @objc func manterTela(_ call: CAPPluginCall) {
        let ligada = call.getBool("ligada") ?? false
        DispatchQueue.main.async { UIApplication.shared.isIdleTimerDisabled = ligada; call.resolve() }
    }

    @objc func vibrar(_ call: CAPPluginCall) {
        let vezes = max(1, min(call.getInt("vezes") ?? 1, 5))
        DispatchQueue.main.async {
            let motor = UIImpactFeedbackGenerator(style: vezes > 1 ? .heavy : .light)
            for i in 0..<vezes { DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * 0.18) { motor.impactOccurred() } }
            call.resolve()
        }
    }

    @objc func compartilhar(_ call: CAPPluginCall) {
        guard let texto = call.getString("texto") else { return call.reject("Nada para compartilhar") }
        var item: Any = texto
        if let nome = call.getString("nome") {
            let url = FileManager.default.temporaryDirectory.appendingPathComponent((nome as NSString).lastPathComponent)
            do { try Data(texto.utf8).write(to: url, options: .atomic) } catch { return call.reject(error.localizedDescription) }
            item = url
        }
        DispatchQueue.main.async {
            let folha = UIActivityViewController(activityItems: [item], applicationActivities: nil)
            // No iPad (o app de iPhone também abre lá) a folha precisa de um ponto de origem.
            if let tela = self.bridge?.viewController?.view {
                folha.popoverPresentationController?.sourceView = tela
                folha.popoverPresentationController?.sourceRect = CGRect(x: tela.bounds.midX, y: tela.bounds.maxY - 60, width: 0, height: 0)
            }
            self.bridge?.viewController?.present(folha, animated: true)
            call.resolve()
        }
    }
}

/// iOS 26 ou mais novo: alarme do sistema, que toca no silencioso e com a tela bloqueada.
/// Antes disso: notificação com som.
actor Alarmes {
    static let unico = Alarmes()
    private let memoria = UserDefaults.standard
    private let prefixo = "alarme:"

    static var estado: String {
        if #available(iOS 26.0, *) {
            switch AlarmManager.shared.authorizationState {
            case .authorized: return "sistema"
            case .denied: return "negado"
            default: return "pendente"
            }
        }
        return "pendente"
    }

    func marcar(_ chave: String, para fim: Date, titulo: String) async throws -> String {
        cancelar(chave)
        guard fim > Date() else { return Alarmes.estado }
        if #available(iOS 26.0, *) {
            guard try await AlarmManager.shared.requestAuthorization() == .authorized else { return "negado" }
            // A pessoa pode demorar no pedido de permissão.
            guard fim > Date() else { return "sistema" }
            let id = UUID()
            _ = try await AlarmManager.shared.schedule(id: id, configuration: configuracao(fim, titulo))
            memoria.set(id.uuidString, forKey: prefixo + chave)
            return "sistema"
        }
        let centro = UNUserNotificationCenter.current()
        guard try await centro.requestAuthorization(options: [.alert, .sound]) else { return "negado" }
        guard fim > Date() else { return "aviso" }
        let aviso = UNMutableNotificationContent()
        aviso.title = titulo
        aviso.body = "Tempo esgotado."
        aviso.sound = .default
        aviso.interruptionLevel = .active
        let gatilho = UNTimeIntervalNotificationTrigger(timeInterval: max(1, fim.timeIntervalSinceNow), repeats: false)
        try await centro.add(UNNotificationRequest(identifier: prefixo + chave, content: aviso, trigger: gatilho))
        return "aviso"
    }

    func cancelar(_ chave: String) {
        if #available(iOS 26.0, *) {
            guard let texto = memoria.string(forKey: prefixo + chave), let id = UUID(uuidString: texto) else { return }
            // Se já está tocando, parar; se ainda não tocou, cancelar.
            try? AlarmManager.shared.stop(id: id)
            try? AlarmManager.shared.cancel(id: id)
            memoria.removeObject(forKey: prefixo + chave)
            return
        }
        let centro = UNUserNotificationCenter.current()
        centro.removePendingNotificationRequests(withIdentifiers: [prefixo + chave])
        centro.removeDeliveredNotifications(withIdentifiers: [prefixo + chave])
    }

    @available(iOS 26.0, *)
    private func configuracao(_ fim: Date, _ titulo: String) -> AlarmManager.AlarmConfiguration<DadosAlarme> {
        let texto = LocalizedStringResource(stringLiteral: titulo)
        let alerta: AlarmPresentation.Alert
        if #available(iOS 26.1, *) {
            alerta = AlarmPresentation.Alert(title: texto)
        } else {
            alerta = AlarmPresentation.Alert(title: texto, stopButton: AlarmButton(text: "Parar", textColor: .white, systemImageName: "stop.fill"))
        }
        let vermelho = Color(red: 0.8, green: 0.25, blue: 0.18)
        return .alarm(schedule: .fixed(fim), attributes: AlarmAttributes(presentation: AlarmPresentation(alert: alerta), metadata: DadosAlarme(), tintColor: vermelho))
    }
}

@available(iOS 26.0, *)
struct DadosAlarme: AlarmMetadata {}
