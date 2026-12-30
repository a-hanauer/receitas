import XCTest

/// Usa o app como uma pessoa usaria: permite o alarme, sai do app (ou bloqueia a tela) e espera tocar.
final class AlarmeTests: XCTestCase {
    private let sistema = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() {
        continueAfterFailure = false
        // Defeito do simulador do iOS 27: o sistema nega o alarme sem mostrar o pedido (developer.apple.com/forums/thread/849449).
        // Continua rodando e aparece como falha conhecida; passa a contar como certo quando a Apple corrigir.
        if ProcessInfo.processInfo.operatingSystemVersion.majorVersion == 27 {
            let opcoes = XCTExpectedFailure.Options()
            opcoes.isStrict = false
            XCTExpectFailure("O simulador do iOS 27 não mostra o pedido de permissão do alarme", options: opcoes)
        }
    }

    override func tearDown() { if (testRun?.failureCount ?? 0) > 0 { foto("falha-" + name.filter { $0.isLetter || $0.isNumber }) } }

    private func foto(_ nome: String) {
        let pasta = ProcessInfo.processInfo.environment["CAPTURAS"] ?? NSTemporaryDirectory()
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: pasta).appendingPathComponent(nome + ".png"))
    }

    private func marcar() {
        let app = XCUIApplication()
        app.launchEnvironment["TESTE_JS"] = "location.hash = '#/ajustes'; return await NATIVO.testar()"
        app.launch()
    }

    private func esperarAlarme(_ nome: String) {
        let titulo = sistema.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS 'Teste do alarme'")).firstMatch
        let tocou = titulo.waitForExistence(timeout: 40)
        foto(nome)
        XCTAssertTrue(tocou, "O alarme não apareceu")
    }

    func test1ForaDoApp() {
        marcar()
        let permitir = sistema.alerts.buttons.matching(NSPredicate(format: "label IN {'Allow', 'Permitir'}")).firstMatch
        XCTAssertTrue(permitir.waitForExistence(timeout: 40), "O pedido de permissão não apareceu")
        foto("alarme-permissao")
        permitir.tap()
        // A permissão pode ter levado mais que os 10 segundos do teste: marca de novo.
        Thread.sleep(forTimeInterval: 1)
        marcar()
        Thread.sleep(forTimeInterval: 7)
        XCUIDevice.shared.press(.home)
        esperarAlarme("alarme-fora-do-app")
    }

    func test2TelaBloqueada() {
        marcar()
        Thread.sleep(forTimeInterval: 7)
        XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton"))
        esperarAlarme("alarme-tela-bloqueada")
    }
}
