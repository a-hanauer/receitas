import XCTest

/// Usa as barras do iOS como uma pessoa: troca de aba, abre uma receita, volta pelo botão e pelo gesto.
final class NavegacaoTests: XCTestCase {
    private let app = XCUIApplication()

    private func foto(_ nome: String) {
        let pasta = ProcessInfo.processInfo.environment["CAPTURAS"] ?? NSTemporaryDirectory()
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: pasta).appendingPathComponent(nome + ".png"))
    }

    private func espera(_ s: TimeInterval) { Thread.sleep(forTimeInterval: s) }
    private func toca(_ e: XCUIElement, _ oque: String) {
        XCTAssertTrue(e.waitForExistence(timeout: 20), "Não achei \(oque)")
        e.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
    }
    private func pagina(_ texto: String) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", texto)).firstMatch
    }
    private func voltar() -> XCUIElement { app.navigationBars.buttons.element(boundBy: 0) }

    override func setUp() {
        continueAfterFailure = false
        app.launch()
        XCTAssertTrue(app.tabBars.buttons["Receitas"].waitForExistence(timeout: 60), "O menu de baixo não apareceu")
        // O menu só aceita toques depois que a página abre.
        XCTAssertTrue(app.navigationBars.buttons["Ajustes"].waitForExistence(timeout: 60), "A página não abriu")
        espera(2)
    }

    override func tearDown() { if (testRun?.failureCount ?? 0) > 0 { foto("falha-" + name.filter { $0.isLetter || $0.isNumber }) } }

    func test1AbasEVoltar() {
        toca(app.tabBars.buttons["Receitas"], "a aba Receitas")
        XCTAssertTrue(pagina("Peixes").waitForExistence(timeout: 10))
        foto("nav-receitas")
        app.swipeUp()
        espera(1)
        foto("nav-receitas-rolada")
        app.swipeDown(); app.swipeDown()
        toca(pagina("Ovos"), "a seção Ovos")
        espera(1.5)
        XCTAssertTrue(app.navigationBars.buttons.count > 0)
        foto("nav-secao")
        toca(app.webViews.links.matching(NSPredicate(format: "label CONTAINS 'min'")).firstMatch, "uma receita")
        XCTAssertTrue(app.navigationBars.buttons["Compartilhar receita"].waitForExistence(timeout: 10))
        espera(1)
        foto("nav-receita")
        app.swipeUp()
        espera(1)
        foto("nav-receita-rolada")
        toca(voltar(), "o botão de voltar")
        espera(1.5)
        XCTAssertFalse(app.navigationBars.buttons["Compartilhar receita"].exists, "O botão de voltar não funcionou")
        // Gesto: arrasta da borda, para no meio (foto) e completa.
        let borda = app.coordinate(withNormalizedOffset: CGVector(dx: 0.002, dy: 0.5))
        borda.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5)))
        espera(1.5)
        foto("nav-gesto")
        XCTAssertTrue(app.navigationBars.buttons["Nova receita"].waitForExistence(timeout: 5), "O gesto de voltar não funcionou")
    }

    func test2Menus() {
        toca(app.tabBars.buttons["Receitas"], "a aba Receitas")
        toca(pagina("Ovos"), "a seção Ovos")
        espera(1.5)
        toca(pagina("Padrão"), "Ordenar por")
        espera(1.5)
        foto("nav-menu-ordenar")
        toca(app.buttons.matching(NSPredicate(format: "label CONTAINS 'A a Z'")).firstMatch, "A a Z")
        espera(1.5)
        XCTAssertTrue(pagina("A a Z").exists, "A escolha não valeu")
        toca(pagina("Favoritar"), "favoritar")
        espera(1)
        toca(pagina("das favoritas"), "tirar das favoritas")
        espera(1.5)
        foto("nav-favoritas")
        XCTAssertTrue(app.buttons["Tirar das favoritas"].exists)
    }

    func test3ComprasEPreparo() {
        toca(app.tabBars.buttons["Compras"], "a aba Compras")
        toca(app.navigationBars.buttons["Adicionar"], "Adicionar")
        espera(1.5)
        foto("nav-folha")
        XCTAssertTrue(pagina("Buscar ou digitar").exists || app.searchFields.count > 0 || app.textFields.count > 0, "A folha não abriu")
    }
}
