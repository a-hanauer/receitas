import Capacitor
import UIKit

/// Tela do app: a página web ocupa tudo e, por cima dela, ficam as barras de verdade do iOS.
/// O nativo.js descreve a tela atual (aba, título, botões) e recebe de volta os toques.
final class Navegacao: UIViewController {
    static weak var atual: Navegacao?
    let web = TelaPrincipal()
    let controles = Controles()
    let rodape = Rodape()
    private let abas = UITabBarController()
    private let topo = UINavigationBar()
    private let ancora = BotaoDeMenu(type: .custom)
    private let nomes = ["hoje", "calendario", "receitas", "compras"]
    private var tela = Tela()
    private var itensDoTopo: [String: UIBarButtonItem] = [:]

    private var segura = false
    private var guardada: Tela?
    private var foto: UIView?
    private var numeroDaFoto = 0
    private var arrastando = false
    private var bordaDoTopo: UIInteraction?

    override var childForStatusBarStyle: UIViewController? { web.parent === self ? web : nil }
    override var childForStatusBarHidden: UIViewController? { web.parent === self ? web : nil }

    override func loadView() {
        let raiz = Passagem()
        raiz.alvo = { [weak self] ponto, evento in self?.barraEm(ponto, evento) }
        view = raiz
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        Navegacao.atual = self
        view.backgroundColor = UIColor(named: "Fundo")
        poe(web)
        montaAbas()
        montaRodape()
        montaTopo()
        controles.rolagem = web.webView?.scrollView
        controles.mudou = { [weak self] id, valor in self?.js("controle", [id, valor]) }
        controles.enviou = { [weak self] id in self?.js("enviar", id) }
        ancora.frame = .zero
        ancora.showsMenuAsPrimaryAction = true
        ancora.isAccessibilityElement = false
        view.insertSubview(ancora, belowSubview: web.view)

        let gesto = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(arrasta))
        gesto.edges = .left
        gesto.delegate = self
        view.addGestureRecognizer(gesto)
        web.webView?.scrollView.panGestureRecognizer.require(toFail: gesto)
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        medidas()
    }

    private func poe(_ filho: UIViewController) {
        addChild(filho)
        filho.view.frame = view.bounds
        filho.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(filho.view)
        filho.didMove(toParent: self)
    }

    /// Só as barras recebem o toque; o resto passa para a página.
    private func barraEm(_ ponto: CGPoint, _ evento: UIEvent?) -> UIView? {
        let barra = abas.tabBar
        if tela.continuar != nil, abas.view.alpha > 0.5, continuar.window != nil,
           continuar.point(inside: continuar.convert(ponto, from: view), with: evento) { return continuar }
        if !abasEscondidas, abas.view.alpha > 0.5,
           barra.point(inside: barra.convert(ponto, from: view), with: evento),
           let v = abas.view.hitTest(abas.view.convert(ponto, from: view), with: evento), v !== barra, v.isDescendant(of: barra) || v is UIControl { return v }
        if !topo.isHidden, topo.alpha > 0.5, let v = topo.hitTest(topo.convert(ponto, from: view), with: evento) {
            if tela.fundo { return v }
            var pai: UIView? = v
            while let p = pai, p !== topo { if p is UIControl { return v }; pai = p.superview }
        }
        if rodape.alpha > 0.5, let v = rodape.hitTest(rodape.convert(ponto, from: view), with: evento), v is UIControl { return v }
        guard web.parent === self else { return nil }
        return web.view.hitTest(web.view.convert(ponto, from: view), with: evento)
    }

    /// A página precisa saber onde as barras terminam para não esconder conteúdo.
    private func medidas() {
        let baixo = max(0, view.bounds.height - abas.tabBar.convert(abas.tabBar.bounds, to: view).minY)
        js("medidas", ["seguroTopo": view.safeAreaInsets.top, "seguroBaixo": view.safeAreaInsets.bottom, "topo": topo.frame.maxY, "baixo": abasEscondidas ? 0 : baixo, "vidro": Self.vidro])
    }

    func js(_ funcao: String, _ dados: Any, depois: (() -> Void)? = nil) {
        guard let json = try? JSONSerialization.data(withJSONObject: [dados]), let texto = String(data: json, encoding: .utf8) else { return }
        web.webView?.evaluateJavaScript("window.NATIVO && NATIVO.\(funcao) && NATIVO.\(funcao)(...[\(texto)[0]].flat()); 0") { _, _ in depois?() }
    }

    // MARK: Menu de baixo

    private var abasEscondidas = false
    private func montaAbas() {
        let itens = [("Hoje", "sun.max"), ("Calendário", "calendar"), ("Receitas", "book.closed"), ("Compras", "basket")]
        abas.viewControllers = itens.map { nome, icone in
            let vazia = UIViewController()
            vazia.view.backgroundColor = .clear
            vazia.tabBarItem = UITabBarItem(title: nome, image: UIImage(systemName: icone), selectedImage: UIImage(systemName: icone + ".fill") ?? UIImage(systemName: icone))
            vazia.tabBarItem.badgeColor = UIColor(red: 1, green: 0.894, blue: 0.561, alpha: 1)
            for estado in [UIControl.State.normal, .selected] {
                vazia.tabBarItem.setBadgeTextAttributes([.foregroundColor: UIColor(red: 0.165, green: 0.082, blue: 0.071, alpha: 1)], for: estado)
            }
            return vazia
        }
        abas.view.backgroundColor = .clear
        abas.delegate = self
        // Vidro padrão do iOS, claro ou escuro conforme o aparelho (escolha do André em 30/12/2026).
        abas.tabBar.tintColor = UIColor(named: "Vermelho")
        poe(abas)
        abas.view.alpha = 0  // só aparece com a primeira tela; escondida pelo sistema, a barra nasce sem os nomes
        if #available(iOS 26.0, *), let rolagem = web.webView?.scrollView {
            abas.tabBarMinimizeBehavior = .onScrollDown
            abas.viewControllers?.forEach { $0.setContentScrollView(rolagem, for: .bottom) }
        }
    }

    private func esconde(_ sim: Bool, animado: Bool) {
        abasEscondidas = sim
        if #available(iOS 18.0, *) { abas.setTabBarHidden(sim, animated: animado) } else { abas.tabBar.isHidden = sim }
    }

    /// Preparo em andamento: fica encaixado no menu de baixo, como a música no app Música.
    private let continuar = BarraDeContinuar()
    static var vidro: Bool { if #available(iOS 26.0, *) { return true } else { return false } }

    func figura(_ imagem: UIImage?) { continuar.imagem.image = imagem }

    private func mostraContinuar(_ c: Tela.Continuar?) {
        guard #available(iOS 26.0, *) else { return }
        if let c {
            continuar.nome.text = c.nome
            continuar.detalhe.text = c.detalhe
            continuar.accessibilityLabel = "Continuar \(c.nome), \(c.detalhe)"
            guard abas.bottomAccessory == nil else { return }
            continuar.toque = { [weak self] in self?.js("toque", "#cookbar .cb-go") }
            abas.setBottomAccessory(UITabAccessory(contentView: continuar), animated: true)
        } else if abas.bottomAccessory != nil {
            abas.setBottomAccessory(nil, animated: true)
        }
    }

    // MARK: Botões do rodapé

    private func montaRodape() {
        rodape.translatesAutoresizingMaskIntoConstraints = false
        rodape.alpha = 0
        rodape.toque = { [weak self] in self?.js("toque", $0) }
        view.addSubview(rodape)
        let embaixo = rodape.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor)
        embaixo.priority = .defaultHigh
        NSLayoutConstraint.activate([
            embaixo,
            rodape.bottomAnchor.constraint(lessThanOrEqualTo: view.bottomAnchor, constant: -16),
            rodape.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            rodape.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20)
        ])
        ligaBordaDoRodape(true)
    }

    private var bordaDoRodape: UIInteraction?
    private func ligaBordaDoRodape(_ sim: Bool) {
        guard #available(iOS 26.0, *) else { return }
        if let antiga = bordaDoRodape { rodape.removeInteraction(antiga); bordaDoRodape = nil }
        guard sim else { return }
        let borda = UIScrollEdgeElementContainerInteraction()
        borda.scrollView = web.webView?.scrollView
        borda.edge = .bottom
        rodape.addInteraction(borda)
        bordaDoRodape = borda
    }

    // MARK: Barra do topo

    private func montaTopo() {
        topo.translatesAutoresizingMaskIntoConstraints = false
        topo.delegate = self
        topo.isHidden = true
        view.addSubview(topo)
        NSLayoutConstraint.activate([
            topo.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            topo.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            topo.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        if #unavailable(iOS 26.0) { topo.tintColor = UIColor(named: "Vermelho") }
        poeFundo(false)
    }

    /// Sem faixa no topo: a página passa por baixo da Dynamic Island. Ao rolar, só o desfoque suave do sistema.
    private func poeFundo(_ sim: Bool) {
        let a = UINavigationBarAppearance()
        a.configureWithTransparentBackground()
        if #available(iOS 26.0, *) {
            web.webView?.scrollView.topEdgeEffect.isHidden = !sim
            web.webView?.scrollView.topEdgeEffect.style = .soft
            if sim, bordaDoTopo == nil {
                let borda = UIScrollEdgeElementContainerInteraction()
                borda.scrollView = web.webView?.scrollView
                borda.edge = .top
                topo.addInteraction(borda)
                bordaDoTopo = borda
            } else if !sim, let borda = bordaDoTopo {
                topo.removeInteraction(borda)
                bordaDoTopo = nil
            }
        } else if sim {
            a.configureWithDefaultBackground()
        }
        topo.standardAppearance = a
        topo.scrollEdgeAppearance = a
        topo.compactAppearance = a
    }

    private func botao(_ b: Botao) -> UIBarButtonItem {
        let acao = UIAction(title: b.icone == nil ? b.rotulo : "", image: b.icone.flatMap { UIImage(systemName: $0) }) { [weak self] _ in self?.js("toque", b.id) }
        let item = UIBarButtonItem(primaryAction: acao)
        item.accessibilityLabel = b.rotulo
        item.accessibilityIdentifier = b.id
        if b.destaque {
            item.tintColor = UIColor(red: 0.788, green: 0.157, blue: 0.102, alpha: 1)
            if #available(iOS 26.0, *) { item.style = .prominent } else { item.style = .done }
        } else if b.ativo {
            item.tintColor = UIColor(named: "Vermelho")
        }
        return item
    }

    // MARK: Descrição da tela

    func mostra(_ nova: Tela) {
        guard !segura else { guardada = nova; return }
        let antes = tela
        tela = nova

        if let aba = nova.aba, let i = nomes.firstIndex(of: aba) {
            if abas.selectedIndex != i { abas.selectedIndex = i }
        }
        if (nova.aba == nil) != abasEscondidas { esconde(nova.aba == nil, animado: antes.pagina != "") }
        abas.viewControllers?.last?.tabBarItem.badgeValue = nova.compras > 0 ? String(nova.compras) : nil

        let item = topo.items?.last
        if antes.pagina != nova.pagina || antes.voltar != nova.voltar || item == nil {
            let novo = UINavigationItem()
            var pilha = [novo]
            if let voltar = nova.voltar {
                let anterior = UINavigationItem(title: voltar)
                anterior.backButtonDisplayMode = .minimal
                pilha.insert(anterior, at: 0)
                novo.backAction = UIAction { [weak self] _ in self?.voltar() }
            }
            preenche(novo, nova)
            topo.setItems(pilha, animated: false)
        } else if let item, antes.botoes != nova.botoes || antes.esquerda != nova.esquerda || antes.titulo != nova.titulo {
            preenche(item, nova, anterior: antes)
        }
        if antes.fundo != nova.fundo { poeFundo(nova.fundo) }
        topo.isHidden = false
        topo.overrideUserInterfaceStyle = nova.escura ? .dark : .unspecified
        mostraContinuar(nova.coberta ? nil : nova.continuar)
        rodape.mostra(nova.coberta ? [] : nova.rodape)
        let alfa: CGFloat = nova.coberta ? 0 : 1
        if antes.pagina.isEmpty {
            abas.view.alpha = alfa; topo.alpha = alfa
        } else if topo.alpha != alfa {
            UIView.animate(withDuration: 0.2) { self.topo.alpha = alfa; self.abas.view.alpha = alfa }
        }
        topo.accessibilityElementsHidden = nova.coberta
        abas.view.accessibilityElementsHidden = nova.coberta
        if antes.pagina != nova.pagina {
            medidas()
            // Tela nova começa com a barra inteira.
            if #available(iOS 26.0, *) { abas.tabBarMinimizeBehavior = .never; abas.tabBarMinimizeBehavior = .onScrollDown }
        }
    }

    private func preenche(_ item: UINavigationItem, _ t: Tela, anterior: Tela? = nil) {
        if anterior?.titulo != t.titulo {
            if anterior != nil {
                let troca = CATransition()
                troca.type = .fade
                troca.duration = 0.2
                topo.layer.add(troca, forKey: "titulo")
            }
            item.title = t.titulo
        }
        if anterior == nil || anterior?.botoes != t.botoes || anterior?.esquerda != t.esquerda {
            itensDoTopo = [:]
            let direita = t.botoes.map { b in let i = botao(b); itensDoTopo[b.id] = i; return i }
            item.rightBarButtonItems = direita.reversed()
            item.leftBarButtonItem = t.esquerda.map { b in let i = botao(b); itensDoTopo[b.id] = i; return i }
        }
    }

    // MARK: Transições

    private var largura: CGFloat { view.bounds.width }

    /// Fotografa a página atual e a deixa por cima, enquanto a nova é desenhada.
    func antesDeEntrar() {
        guard foto == nil else { return }
        segura = true
        guard let f = web.view.snapshotView(afterScreenUpdates: false) else { return }
        f.frame = view.bounds
        view.insertSubview(f, aboveSubview: web.view)
        foto = f
        numeroDaFoto += 1
        let numero = numeroDaFoto
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { [weak self] in
            guard let self, self.numeroDaFoto == numero, self.foto === f, !self.arrastando, self.web.view.transform.isIdentity else { return }
            self.termina()
        }
    }

    /// "lado": tela mais funda; "sobe" e "desce": telas que abrem por cima, como o preparo e o editor.
    func entra(_ modo: String) {
        guard let f = foto else { termina(); return }
        solta()
        if UIAccessibility.isReduceMotionEnabled {
            UIView.animate(withDuration: 0.2, animations: { f.alpha = 0 }, completion: { _ in self.termina() })
            return
        }
        if modo != "lado" {
            let baixo = CGAffineTransform(translationX: 0, y: view.bounds.height)
            topo.alpha = 0; rodape.alpha = 0
            UIView.animate(withDuration: 0.25, delay: 0.2) { self.topo.alpha = 1; self.rodape.alpha = self.rodape.vazio ? 0 : 1 }
            if modo == "sobe" {
                view.insertSubview(f, belowSubview: web.view)
                web.view.transform = baixo
                desliza(0.42) { self.web.view.transform = .identity }
            } else {
                desliza(0.36) { f.transform = baixo }
            }
            return
        }
        view.insertSubview(f, belowSubview: web.view)
        web.view.transform = CGAffineTransform(translationX: largura, y: 0)
        desliza(0.38) { f.transform = CGAffineTransform(translationX: -self.largura * 0.3, y: 0); self.web.view.transform = .identity }
    }

    private func voltar() {
        guard !segura else { return }
        guard tela.deslizar else { js("toque", "voltar"); return }
        preparaVolta { [weak self] in
            guard let self, let f = self.foto else { self?.termina(); return }
            self.solta()
            if UIAccessibility.isReduceMotionEnabled {
                UIView.animate(withDuration: 0.2, animations: { f.alpha = 0 }, completion: { _ in self.termina() })
                return
            }
            self.web.view.transform = CGAffineTransform(translationX: -self.largura * 0.3, y: 0)
            self.desliza(0.36) { f.transform = CGAffineTransform(translationX: self.largura, y: 0); self.web.view.transform = .identity }
        }
    }

    /// A página vai para a tela anterior por baixo da foto da atual.
    private func preparaVolta(_ pronta: @escaping () -> Void) {
        antesDeEntrar()
        web.webView?.callAsyncJavaScript("await NATIVO.volta()", in: nil, in: .page) { _ in pronta() }
    }

    private func desliza(_ tempo: TimeInterval, _ muda: @escaping () -> Void) {
        UIView.animate(withDuration: tempo, delay: 0, usingSpringWithDamping: 1, initialSpringVelocity: 0, options: [.curveEaseOut], animations: muda) { _ in self.termina() }
    }

    /// Aplica a descrição que chegou durante a transição.
    private func solta() {
        segura = false
        if let g = guardada { guardada = nil; mostra(g) }
    }

    private func termina() {
        foto?.removeFromSuperview()
        foto = nil
        web.view.transform = .identity
        arrastando = false
        solta()
    }

    private var voltaPronta = false
    private var fimDoArrasto: Bool?
    private var avanco: CGFloat = 0

    @objc private func arrasta(_ gesto: UIScreenEdgePanGestureRecognizer) {
        let x = max(0, gesto.translation(in: view).x)
        switch gesto.state {
        case .began:
            arrastando = true
            voltaPronta = false
            fimDoArrasto = nil
            avanco = x
            preparaVolta { [weak self] in
                guard let self else { return }
                self.voltaPronta = true
                self.acompanha()
                if let fim = self.fimDoArrasto { self.encerra(fim) }
            }
        case .changed:
            avanco = x
            acompanha()
        case .ended, .cancelled, .failed:
            guard arrastando else { return }
            let fim = gesto.state == .ended && (x + gesto.velocity(in: view).x * 0.25 > largura * 0.5)
            if voltaPronta { encerra(fim) } else { fimDoArrasto = fim }
        default: break
        }
    }

    private func acompanha() {
        foto?.transform = CGAffineTransform(translationX: avanco, y: 0)
        if voltaPronta { web.view.transform = CGAffineTransform(translationX: -0.3 * (largura - avanco), y: 0) }
    }

    private func encerra(_ volta: Bool) {
        if volta {
            solta()
            desliza(0.3) { self.foto?.transform = CGAffineTransform(translationX: self.largura, y: 0); self.web.view.transform = .identity }
            return
        }
        UIView.animate(withDuration: 0.25, animations: {
            self.foto?.transform = .identity
            self.web.view.transform = CGAffineTransform(translationX: -self.largura * 0.3, y: 0)
        }, completion: { _ in
            self.web.view.transform = .identity
            self.web.webView?.callAsyncJavaScript("await NATIVO.desfazVolta()", in: nil, in: .page) { _ in self.termina() }
        })
    }

    // MARK: Folhas

    /// A folha é do sistema (barra, alça, arrastar para fechar). Enquanto está aberta, a página do app mora
    /// dentro dela e, no lugar da página, fica uma foto da tela.
    private var folha: Folha?
    private var fotoDaFolha: UIView?

    func preparaFolha() {
        guard fotoDaFolha == nil, folha == nil, let f = web.view.snapshotView(afterScreenUpdates: false) else { return }
        f.frame = view.bounds
        view.insertSubview(f, aboveSubview: web.view)
        fotoDaFolha = f
    }

    func cancelaFolha() { fotoDaFolha?.removeFromSuperview(); fotoDaFolha = nil }

    func abreFolha(_ d: DadosDaFolha) {
        guard folha == nil else { mudaFolha(d); return }
        let nova = Folha()
        folha = nova
        nova.toque = { [weak self] in self?.js("folhaToque", 0) }
        nova.mediu = { [weak self] topo, baixo in self?.js("medidasFolha", ["topo": topo, "baixo": baixo]) }
        nova.arrastada = { [weak self] in self?.voltaDaFolha(animada: false) }
        nova.loadViewIfNeeded()
        _ = nova.view.keyboardLayoutGuide   // passa a acompanhar o teclado desde já
        // As bordas das barras só valem com a página na mesma tela que elas.
        poeFundo(false)
        ligaBordaDoRodape(false)
        muda(web, para: nova, em: nova.view)
        if let rolagem = web.webView?.scrollView {
            nova.setContentScrollView(rolagem, for: .top)
            if #available(iOS 26.0, *) { rolagem.topEdgeEffect.isHidden = false; rolagem.topEdgeEffect.style = .soft }
        }
        nova.mostra(d)
        let barra = UINavigationController(rootViewController: nova)
        barra.presentationController?.delegate = nova
        nova.ajusta(barra.sheetPresentationController)
        present(barra, animated: true) { [weak self] in if let a = self?.aviso { a.superview?.bringSubviewToFront(a) } }
    }

    func mudaFolha(_ d: DadosDaFolha) { folha?.mostra(d) }

    func fechaFolha() { voltaDaFolha(animada: true) }

    private func voltaDaFolha(animada: Bool) {
        guard let f = folha else { cancelaFolha(); js("folhaSaiu", 0); return }
        if animada, let retrato = f.view.snapshotView(afterScreenUpdates: false) { f.view.addSubview(retrato) }
        folha = nil
        view.endEditing(true)
        muda(web, para: self, em: view)
        view.insertSubview(ancora, belowSubview: web.view)
        poeFundo(tela.fundo)
        ligaBordaDoRodape(true)
        web.webView?.callAsyncJavaScript("await NATIVO.folhaSaiu()", in: nil, in: .page) { [weak self] _ in
            guard let self else { return }
            let foto = self.fotoDaFolha
            self.fotoDaFolha = nil
            UIView.animate(withDuration: 0.2, animations: { foto?.alpha = 0 }, completion: { _ in foto?.removeFromSuperview() })
            let acabou = { [weak self] in self?.js("folhaAcabou", 0); return () }
            if animada, self.presentedViewController != nil { self.dismiss(animated: true, completion: acabou) } else { acabou() }
        }
    }

    private func muda(_ filho: UIViewController, para pai: UIViewController, em lugar: UIView) {
        filho.willMove(toParent: nil)
        filho.view.removeFromSuperview()
        filho.removeFromParent()
        pai.addChild(filho)
        lugar.insertSubview(filho.view, at: 0)
        filho.view.transform = .identity
        filho.view.frame = lugar.bounds
        filho.didMove(toParent: pai)
        pai.setNeedsStatusBarAppearanceUpdate()
    }

    /// Quem pode abrir um aviso agora: a folha aberta ou esta tela.
    private var frente: UIViewController {
        var v: UIViewController = self
        while let p = v.presentedViewController, !p.isBeingDismissed { v = p }
        return v
    }

    // MARK: Avisos curtos

    private var aviso: Aviso?

    /// Fica na janela, por cima da página, dos controles do iOS e da folha. Texto vazio tira o aviso.
    func avisa(_ texto: String, acao: String, em lugar: String) {
        if let antigo = aviso {
            aviso = nil
            UIView.animate(withDuration: 0.2, animations: { antigo.alpha = 0 }, completion: { _ in antigo.removeFromSuperview() })
        }
        guard !texto.isEmpty, let janela = view.window else { return }
        let novo = Aviso(texto, acao: acao) { [weak self] in self?.js("avisoToque", 0) }
        aviso = novo
        janela.addSubview(novo)
        var y = view.convert(topo.frame, to: janela).maxY + 8
        let espaco = janela.bounds.width - 40
        var t = novo.systemLayoutSizeFitting(CGSize(width: espaco, height: 0), withHorizontalFittingPriority: .fittingSizeLevel, verticalFittingPriority: .fittingSizeLevel)
        if t.width > espaco { t = novo.systemLayoutSizeFitting(CGSize(width: espaco, height: 0), withHorizontalFittingPriority: .required, verticalFittingPriority: .fittingSizeLevel) }
        if lugar == "preparo" { y = janela.bounds.height - janela.safeAreaInsets.bottom - 100 - t.height }
        // Na folha, embaixo e acima do teclado: em cima ele taparia a busca de quem adiciona vários itens.
        if lugar == "folha", let f = folha?.view { y = f.convert(f.keyboardLayoutGuide.layoutFrame, to: janela).minY - 12 - t.height }
        novo.frame = CGRect(x: (janela.bounds.width - t.width) / 2, y: y, width: t.width, height: t.height)
        novo.alpha = 0
        UIView.animate(withDuration: 0.2) { novo.alpha = 1 }
        UIAccessibility.post(notification: .announcement, argument: texto)
    }

    // MARK: Listas de escolha e confirmações

    /// Responde com o número da opção escolhida, ou -1.
    func escolher(_ p: Escolha, _ responde: @escaping (Int) -> Void) {
        if presentedViewController?.isBeingDismissed == true {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in
                if let self { self.escolher(p, responde) } else { responde(-1) }
            }
            return
        }
        if p.menu, #available(iOS 17.4, *), let origem = p.origem {
            abreMenu(p, origem, responde)
            return
        }
        let folha = UIAlertController(title: p.titulo, message: p.mensagem, preferredStyle: p.centro ? .alert : .actionSheet)
        for (i, o) in p.opcoes.enumerated() {
            let acao = UIAlertAction(title: o.rotulo, style: o.perigo ? .destructive : .default) { _ in responde(i) }
            folha.addAction(acao)
            if p.centro, !o.perigo { folha.preferredAction = acao }
        }
        folha.addAction(UIAlertAction(title: p.cancelar ?? "Cancelar", style: .cancel) { _ in responde(-1) })
        if let balao = folha.popoverPresentationController {
            if let id = p.botao, let item = itensDoTopo[id] {
                balao.sourceItem = item
            } else {
                let onde: UIView = web.view
                balao.sourceView = onde
                balao.sourceRect = p.origem ?? CGRect(x: onde.bounds.midX, y: onde.bounds.maxY - 80, width: 1, height: 1)
            }
        }
        frente.present(folha, animated: true)
    }

    @available(iOS 17.4, *)
    private func abreMenu(_ p: Escolha, _ origem: CGRect, _ responde: @escaping (Int) -> Void) {
        var respondeu = false
        let uma = { (i: Int) in if !respondeu { respondeu = true; responde(i) } }
        var grupos: [(String, [UIAction])] = []
        for (i, o) in p.opcoes.enumerated() {
            let acao = UIAction(title: o.rotulo, subtitle: o.detalhe, attributes: o.perigo ? .destructive : [], state: o.marcado ? .on : .off) { _ in uma(i) }
            if grupos.last?.0 == o.secao { grupos[grupos.count - 1].1.append(acao) } else { grupos.append((o.secao, [acao])) }
        }
        let filhos: [UIMenuElement] = grupos.count == 1 && grupos[0].0.isEmpty
            ? grupos[0].1 : grupos.map { UIMenu(title: $0.0, options: .displayInline, children: $0.1) }
        ancora.menu = UIMenu(title: p.titulo ?? "", children: filhos)
        web.view.superview?.insertSubview(ancora, belowSubview: web.view)
        ancora.frame = origem
        ancora.fechou = { uma(-1) }
        ancora.performPrimaryAction()
    }
}

// MARK: Delegados

extension Navegacao: UITabBarControllerDelegate, UINavigationBarDelegate, UIGestureRecognizerDelegate {
    func tabBarController(_ c: UITabBarController, shouldSelect vc: UIViewController) -> Bool {
        guard !segura, let i = c.viewControllers?.firstIndex(of: vc) else { return false }
        js("aba", nomes[i])
        return true
    }

    func position(for bar: UIBarPositioning) -> UIBarPosition { .topAttached }

    func gestureRecognizerShouldBegin(_ g: UIGestureRecognizer) -> Bool {
        tela.deslizar && !tela.coberta && !segura && fotoDaFolha == nil && presentedViewController == nil
    }
}

/// Decide quem recebe o toque: uma das barras ou a página.
private final class Passagem: UIView {
    var alvo: ((CGPoint, UIEvent?) -> UIView?)?
    override func hitTest(_ ponto: CGPoint, with evento: UIEvent?) -> UIView? {
        guard isUserInteractionEnabled, bounds.contains(ponto) else { return nil }
        return alvo?(ponto, evento) ?? super.hitTest(ponto, with: evento)
    }
}

/// Botão invisível que abre o menu do sistema no lugar em que a pessoa tocou na página.
private final class BotaoDeMenu: UIButton {
    var fechou: (() -> Void)?
    override func contextMenuInteraction(_ i: UIContextMenuInteraction, willEndFor c: UIContextMenuConfiguration, animator: UIContextMenuInteractionAnimating?) {
        super.contextMenuInteraction(i, willEndFor: c, animator: animator)
        let f = fechou
        if let animator { animator.addCompletion { f?() } } else { f?() }
    }
}

// MARK: O que vem do nativo.js

struct Botao: Equatable {
    var id = "", rotulo = ""
    var icone: String?
    var destaque = false, ativo = false

    init?(_ d: Any?) {
        guard let d = d as? [String: Any], let id = d["id"] as? String else { return nil }
        self.id = id
        rotulo = d["rotulo"] as? String ?? ""
        icone = d["icone"] as? String
        destaque = d["destaque"] as? Bool ?? false
        ativo = d["ativo"] as? Bool ?? false
    }
}

struct Tela {
    var pagina = "", titulo = ""
    var aba: String?, voltar: String?
    var compras = 0
    var deslizar = false, fundo = false, coberta = false, escura = false
    struct Continuar { var nome: String, detalhe: String }
    var continuar: Continuar?
    var rodape: [Rodape.Acao] = []
    var esquerda: Botao?
    var botoes: [Botao] = []

    init() {}
    init(_ d: [String: Any]) {
        pagina = d["pagina"] as? String ?? ""
        titulo = d["titulo"] as? String ?? ""
        aba = d["aba"] as? String
        voltar = d["voltar"] as? String
        compras = (d["compras"] as? NSNumber)?.intValue ?? 0
        deslizar = d["deslizar"] as? Bool ?? false
        fundo = d["fundo"] as? Bool ?? false
        coberta = d["coberta"] as? Bool ?? false
        escura = d["escura"] as? Bool ?? false
        if let c = d["continuar"] as? [String: Any] { continuar = Continuar(nome: c["nome"] as? String ?? "", detalhe: c["detalhe"] as? String ?? "") }
        rodape = (d["rodape"] as? [Any] ?? []).compactMap { Rodape.Acao($0) }
        esquerda = Botao(d["esquerda"])
        botoes = (d["botoes"] as? [Any] ?? []).compactMap { Botao($0) }
    }
}

struct Escolha {
    struct Opcao { var rotulo: String, detalhe: String?, secao: String, marcado: Bool, perigo: Bool }
    var titulo: String?, mensagem: String?, cancelar: String?, botao: String?
    var menu = false, centro = false
    var origem: CGRect?
    var opcoes: [Opcao] = []

    init(_ d: [String: Any]) {
        titulo = d["titulo"] as? String
        mensagem = d["mensagem"] as? String
        cancelar = d["cancelar"] as? String
        botao = d["botao"] as? String
        menu = d["menu"] as? Bool ?? false
        centro = d["centro"] as? Bool ?? false
        let o = (d["origem"] as? [Any] ?? []).compactMap { ($0 as? NSNumber)?.doubleValue }
        if o.count == 4 { origem = CGRect(x: o[0], y: o[1], width: o[2], height: o[3]) }
        opcoes = (d["opcoes"] as? [[String: Any]] ?? []).map {
            Opcao(rotulo: $0["rotulo"] as? String ?? "", detalhe: $0["detalhe"] as? String, secao: $0["secao"] as? String ?? "",
                  marcado: $0["marcado"] as? Bool ?? false, perigo: $0["perigo"] as? Bool ?? false)
        }
    }
}
