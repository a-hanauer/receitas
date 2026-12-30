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

    private func botao(_ id: String) -> XCUIElement { app.buttons.matching(identifier: id).firstMatch }

    func test3Folhas() {
        toca(app.tabBars.buttons["Compras"], "a aba Compras")
        toca(app.navigationBars.buttons["Adicionar"], "Adicionar")
        XCTAssertTrue(app.navigationBars["Adicionar"].waitForExistence(timeout: 10), "A folha não abriu")
        let busca = app.descendants(matching: .any).matching(NSPredicate(format: "placeholderValue == 'Buscar ou digitar um item'")).firstMatch
        if !busca.waitForExistence(timeout: 10) { print("ARVORE " + app.debugDescription) }
        toca(busca, "a busca")
        busca.typeText("Item de teste\n")
        espera(1)
        foto("nav-folha-busca")
        XCTAssertTrue(app.staticTexts["Item de teste na lista"].exists, "O item não entrou na lista")
        XCTAssertFalse((busca.value as? String ?? "").contains("Item de teste"), "O campo não esvaziou")
        toca(app.buttons["Tornar frequente"], "Tornar frequente")
        XCTAssertTrue(app.staticTexts["Item de teste na lista"].waitForNonExistence(timeout: 5), "O aviso não saiu")
        toca(app.navigationBars["Adicionar"].buttons["Pronto"], "Pronto")
        espera(1.5)
        foto("nav-folha-fechada")
        XCTAssertFalse(app.navigationBars["Adicionar"].exists, "A folha não fechou")
        toca(pagina("Ver tudo"), "Ver tudo")
        XCTAssertTrue(app.navigationBars["Em casa"].waitForExistence(timeout: 10), "A segunda folha não abriu")
        espera(1)
        app.navigationBars["Em casa"].coordinate(withNormalizedOffset: CGVector(dx: 0.4, dy: 0.5))
            .press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.4, dy: 0.98)))
        espera(1.5)
        foto("nav-folha-arrastada")
        XCTAssertFalse(app.navigationBars["Em casa"].exists, "Arrastar não fechou a folha")
        toca(app.tabBars.buttons["Receitas"], "a aba Receitas")
        XCTAssertTrue(pagina("Peixes").waitForExistence(timeout: 10), "O app parou depois da folha")
    }

    func test4Preparo() {
        toca(app.tabBars.buttons["Receitas"], "a aba Receitas")
        toca(pagina("Peixes"), "a seção Peixes")
        espera(1.5)
        toca(app.webViews.links.matching(NSPredicate(format: "label CONTAINS 'min'")).firstMatch, "uma receita")
        espera(1.5)
        app.swipeUp()
        espera(1)
        toca(app.segmentedControls.buttons["Preparo"], "a parte Preparo")
        espera(0.8)
        foto("nav-seletor")
        toca(botao("#app .cta-bar [data-act=cook]"), "Começar preparo")
        XCTAssertTrue(botao("#cook [data-act=next]").waitForExistence(timeout: 10), "O preparo não abriu")
        espera(1)
        toca(botao("#cook [data-act=next]"), "Próximo passo")
        espera(0.8)
        foto("nav-preparo")
        toca(app.navigationBars.buttons["Todos os passos"], "Todos os passos")
        espera(1.5)
        foto("nav-passos")
        toca(app.navigationBars["Passos"].buttons["Fechar"], "Fechar")
        espera(1.2)
        toca(app.navigationBars.buttons["Minimizar preparo"], "Minimizar")
        espera(2)
        foto("nav-continuar")
        if #available(iOS 26.0, *) {
            toca(app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Continuar '")).firstMatch, "a barra Continuar")
            XCTAssertTrue(botao("#cook [data-act=next]").waitForExistence(timeout: 10), "Continuar não voltou ao preparo")
        }
    }

    func test5TemaECarrossel() {
        let prato = app.webViews.links.matching(NSPredicate(format: "label BEGINSWITH 'Abrir '")).firstMatch
        XCTAssertTrue(prato.waitForExistence(timeout: 10), "Não achei as ideias")
        prato.swipeLeft()
        espera(1)
        foto("nav-carrossel")
        toca(app.navigationBars.buttons["Ajustes"], "Ajustes")
        espera(1.5)
        toca(app.segmentedControls.buttons["Escuro"], "Escuro")
        espera(1.5)
        foto("nav-tema-escuro")
        toca(app.segmentedControls.buttons["Claro"], "Claro")
        espera(1.5)
        foto("nav-tema-claro")
        toca(app.segmentedControls.buttons["Sistema"], "Sistema")
        XCTAssertTrue(app.segmentedControls.buttons["Sistema"].isSelected, "O tema não mudou")
    }

    func test6BotaoDaPagina() {
        // Com uma receita já marcada para hoje, o botão da tela é outro.
        if app.buttons["Fazer hoje"].waitForExistence(timeout: 3) { toca(app.buttons["Fazer hoje"], "Fazer hoje") }
        XCTAssertTrue(app.buttons["Começar preparo"].waitForExistence(timeout: 5), "Fazer hoje não pôs a receita no dia")
        espera(1)
        foto("nav-botoes-hoje")
        toca(app.buttons["Começar preparo"], "Começar preparo")
        XCTAssertTrue(app.navigationBars.buttons["Minimizar preparo"].waitForExistence(timeout: 10), "Começar preparo não abriu o preparo")
    }
}
