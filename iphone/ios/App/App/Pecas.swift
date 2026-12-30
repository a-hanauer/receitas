import UIKit

// Peças do iOS usadas pela Navegacao: a folha, os botões do rodapé, a barra do preparo em andamento e os
// controles que ficam dentro da página (seletor, chave, busca e botões).

private let vermelhoCheio = UIColor(red: 0.788, green: 0.157, blue: 0.102, alpha: 1)

// MARK: Folha

struct DadosDaFolha {
    var titulo = "", botao: String?, pronto = false, grande = false, altura: CGFloat = 0
    init(_ d: [String: Any]) {
        titulo = d["titulo"] as? String ?? ""
        botao = d["botao"] as? String
        pronto = d["pronto"] as? Bool ?? false
        grande = d["grande"] as? Bool ?? false
        altura = CGFloat((d["altura"] as? NSNumber)?.doubleValue ?? 0)
    }
}

final class Folha: UIViewController, UIAdaptivePresentationControllerDelegate {
    var toque: (() -> Void)?
    var mediu: ((CGFloat, CGFloat) -> Void)?
    var arrastada: (() -> Void)?
    private var dados: DadosDaFolha?
    private var medida = CGPoint.zero

    override func viewDidLoad() {
        super.viewDidLoad()
        // Um tom acima da tela no escuro, para a folha se destacar (o mesmo --bg da .folha no nativo.css).
        view.backgroundColor = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.11, green: 0.086, blue: 0.082, alpha: 1) : .white }
        navigationItem.largeTitleDisplayMode = .never
    }

    func mostra(_ d: DadosDaFolha) {
        let antes = dados
        dados = d
        title = d.titulo
        if antes?.botao != d.botao || antes?.pronto != d.pronto {
            navigationItem.leftBarButtonItem = nil
            navigationItem.rightBarButtonItem = nil
            if let rotulo = d.botao {
                let acao = UIAction { [weak self] _ in self?.toque?() }
                let item = UIBarButtonItem(systemItem: d.pronto ? .done : .close, primaryAction: acao)
                item.accessibilityLabel = rotulo
                item.accessibilityIdentifier = "folha"
                if d.pronto { item.tintColor = vermelhoCheio; navigationItem.rightBarButtonItem = item } else { navigationItem.leftBarButtonItem = item }
            }
        }
        guard antes != nil, antes?.altura != d.altura || antes?.grande != d.grande, let folha = navigationController?.sheetPresentationController else { return }
        folha.animateChanges { self.ajusta(folha) }
    }

    /// Alta quando a lista é longa; senão, do tamanho do conteúdo.
    func ajusta(_ folha: UISheetPresentationController?) {
        guard let folha else { return }
        folha.prefersGrabberVisible = true
        if dados?.grande == true { folha.detents = [.large()]; return }
        folha.detents = [.custom(identifier: .init("conteudo")) { [weak self] limite in
            guard let self, let d = self.dados else { return nil }
            let topo = self.medida.x > 0 ? self.medida.x : 70
            return min(d.altura + topo + 28, limite.maximumDetentValue)
        }]
        folha.invalidateDetents()
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        let nova = CGPoint(x: view.safeAreaInsets.top, y: view.safeAreaInsets.bottom)
        guard nova != medida, nova.x > 0 else { return }
        medida = nova
        mediu?(nova.x, nova.y)
        if dados?.grande != true { navigationController?.sheetPresentationController?.invalidateDetents() }
    }

    func presentationControllerDidDismiss(_ p: UIPresentationController) { arrastada?() }
}

// MARK: Rodapé

/// Botões principais no pé da tela: Começar preparo, Próximo passo.
final class Rodape: UIStackView {
    struct Acao: Equatable {
        var id = "", rotulo = "", destaque = false, ligado = true
        init?(_ d: Any?) {
            guard let d = d as? [String: Any], let id = d["id"] as? String else { return nil }
            self.id = id
            rotulo = d["rotulo"] as? String ?? ""
            destaque = d["destaque"] as? Bool ?? false
            ligado = d["ligado"] as? Bool ?? true
        }
    }

    var toque: ((String) -> Void)?
    private var acoes: [Acao] = []
    var vazio: Bool { acoes.isEmpty }

    override init(frame: CGRect) {
        super.init(frame: frame)
        spacing = 10
        heightAnchor.constraint(equalToConstant: 52).isActive = true
    }
    required init(coder: NSCoder) { fatalError() }

    func mostra(_ novas: [Acao]) {
        guard novas != acoes else { return }
        let antes = acoes
        acoes = novas
        if novas.isEmpty { UIView.animate(withDuration: 0.2) { self.alpha = 0 }; return }
        if antes.map(\.id) != novas.map(\.id) || arrangedSubviews.count != novas.count {
            arrangedSubviews.forEach { $0.removeFromSuperview() }
            for a in novas {
                let b = UIButton(configuration: Self.estilo(a), primaryAction: UIAction { [weak self] _ in self?.toque?(a.id) })
                b.accessibilityIdentifier = a.id
                b.setContentHuggingPriority(a.destaque ? .defaultLow : .required, for: .horizontal)
                b.setContentCompressionResistancePriority(a.destaque ? .defaultHigh : .required, for: .horizontal)
                addArrangedSubview(b)
            }
        }
        for (b, a) in zip(arrangedSubviews, novas) {
            guard let b = b as? UIButton else { continue }
            b.configuration = Self.estilo(a)
            b.isEnabled = a.ligado
        }
        if alpha == 0 { UIView.animate(withDuration: 0.25) { self.alpha = 1 } }
    }

    private static func estilo(_ a: Acao) -> UIButton.Configuration {
        var c: UIButton.Configuration
        if #available(iOS 26.0, *) { c = a.destaque ? .prominentGlass() : .glass() } else { c = a.destaque ? .filled() : .gray() }
        c.baseForegroundColor = a.destaque ? .white : .label
        if a.destaque { c.baseBackgroundColor = vermelhoCheio }
        c.cornerStyle = .capsule
        c.contentInsets = NSDirectionalEdgeInsets(top: 0, leading: 20, bottom: 0, trailing: 20)
        c.titleLineBreakMode = .byTruncatingTail
        var texto = AttributeContainer()
        texto.font = .systemFont(ofSize: 17, weight: .semibold)
        if a.destaque { texto.foregroundColor = UIColor.white }   // senão o vidro deixa o branco rosado
        c.attributedTitle = AttributedString(a.rotulo, attributes: texto)
        return c
    }
}

// MARK: Desfoque do topo

/// Desfoque suave atrás das barras. A força (0 a 1) vem da rolagem, então ele aparece aos poucos, sem salto.
final class Veu: UIView {
    var forca: CGFloat = 0 { didSet { if forca != oldValue { pinta() } } }
    private let desfoque = UIVisualEffectView(effect: UIBlurEffect(style: .regular))
    private let corte = CAGradientLayer(), cor = CAGradientLayer(), molde = UIView()

    init() {
        super.init(frame: .zero)
        molde.layer.addSublayer(corte)
        desfoque.mask = molde
        addSubview(desfoque)
        layer.addSublayer(cor)
        accessibilityElementsHidden = true
        pinta()
    }
    required init?(coder: NSCoder) { fatalError() }

    override func layoutSubviews() {
        super.layoutSubviews()
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        desfoque.frame = bounds
        molde.frame = bounds
        corte.frame = bounds
        cor.frame = bounds
        CATransaction.commit()
    }

    override func traitCollectionDidChange(_ antes: UITraitCollection?) { super.traitCollectionDidChange(antes); pinta() }

    private func pinta() {
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        let preto = UIColor.black, fundo = (UIColor(named: "Fundo") ?? .systemBackground).resolvedColor(with: traitCollection)
        corte.colors = [preto.withAlphaComponent(forca).cgColor, preto.withAlphaComponent(forca).cgColor, preto.withAlphaComponent(0).cgColor]
        corte.locations = [0, 0.6, 1]
        cor.colors = [fundo.withAlphaComponent(0.85 * forca).cgColor, fundo.withAlphaComponent(0.65 * forca).cgColor, fundo.withAlphaComponent(0).cgColor]
        cor.locations = [0, 0.6, 1]
        isHidden = forca == 0
        CATransaction.commit()
    }
}

// MARK: Aviso curto

/// Cápsula de vidro logo acima do menu de baixo: o que aconteceu à esquerda, a ação (Desfazer) à direita.
/// Sai sozinha quando a página tira o aviso, ou arrastada para baixo.
final class Aviso: UIView {
    private let linha = UIStackView(), rotulo = UILabel()
    private let temAcao: Bool

    init(_ texto: String, acao: String, toque: @escaping () -> Void) {
        temAcao = !acao.isEmpty
        super.init(frame: .zero)
        let fundo: UIVisualEffectView
        if #available(iOS 26.0, *) {
            let vidro = UIGlassEffect(style: .regular)
            vidro.tintColor = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.2, green: 0.165, blue: 0.153, alpha: 0.85) : UIColor(white: 1, alpha: 0.85) }
            fundo = UIVisualEffectView(effect: vidro)
            fundo.cornerConfiguration = .capsule(maximumRadius: 25)
        } else {
            fundo = UIVisualEffectView(effect: UIBlurEffect(style: .systemThickMaterial))
            fundo.layer.cornerRadius = 25
            fundo.layer.cornerCurve = .continuous
            fundo.clipsToBounds = true
        }
        layer.shadowColor = UIColor.black.cgColor
        layer.shadowOpacity = 0.12
        layer.shadowRadius = 14
        layer.shadowOffset = CGSize(width: 0, height: 4)
        fundo.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        addSubview(fundo)

        rotulo.text = texto
        rotulo.font = .systemFont(ofSize: 15, weight: .medium)
        rotulo.textColor = .label
        rotulo.numberOfLines = 0
        rotulo.textAlignment = temAcao ? .natural : .center
        linha.addArrangedSubview(rotulo)
        linha.alignment = .center
        linha.spacing = 12
        if temAcao {
            var c = UIButton.Configuration.plain()
            c.contentInsets = NSDirectionalEdgeInsets(top: 0, leading: 8, bottom: 0, trailing: 20)
            c.baseForegroundColor = UIColor(named: "Vermelho")
            var fonte = AttributeContainer()
            fonte.font = .systemFont(ofSize: 15, weight: .semibold)
            c.attributedTitle = AttributedString(acao, attributes: fonte)
            let b = UIButton(configuration: c, primaryAction: UIAction { _ in toque() })
            b.heightAnchor.constraint(equalToConstant: 50).isActive = true
            b.setContentCompressionResistancePriority(.required, for: .horizontal)
            b.setContentHuggingPriority(.required, for: .horizontal)
            linha.addArrangedSubview(b)
        }
        linha.translatesAutoresizingMaskIntoConstraints = false
        fundo.contentView.addSubview(linha)
        NSLayoutConstraint.activate([
            linha.leadingAnchor.constraint(equalTo: fundo.contentView.leadingAnchor, constant: 20),
            linha.trailingAnchor.constraint(equalTo: fundo.contentView.trailingAnchor, constant: temAcao ? 0 : -20),
            linha.topAnchor.constraint(equalTo: fundo.contentView.topAnchor),
            linha.bottomAnchor.constraint(equalTo: fundo.contentView.bottomAnchor)
        ])
        let arrasto = UISwipeGestureRecognizer(target: self, action: #selector(sai))
        arrasto.direction = .down
        addGestureRecognizer(arrasto)
    }
    required init?(coder: NSCoder) { fatalError() }

    /// Com ação, tem a largura do menu; sem ação, a do texto.
    func entra(largura: CGFloat, pe: CGFloat) {
        let cheia = largura - 40
        let botao = linha.arrangedSubviews.count > 1 ? linha.arrangedSubviews[1].systemLayoutSizeFitting(UIView.layoutFittingCompressedSize).width + linha.spacing : 20
        let texto = rotulo.sizeThatFits(CGSize(width: cheia - 20 - botao, height: .greatestFiniteMagnitude))
        let l = temAcao ? cheia : min(cheia, ceil(texto.width) + 42)
        let a = max(50, ceil(texto.height) + 24)
        frame = CGRect(x: (largura - l) / 2, y: pe - a, width: l, height: a)
        layoutIfNeeded()
        alpha = 0
        transform = CGAffineTransform(translationX: 0, y: 24)
        UIView.animate(withDuration: 0.35, delay: 0, usingSpringWithDamping: 0.85, initialSpringVelocity: 0) { self.alpha = 1; self.transform = .identity }
    }

    @objc func sai() {
        isUserInteractionEnabled = false
        UIView.animate(withDuration: 0.22, animations: { self.alpha = 0; self.transform = CGAffineTransform(translationX: 0, y: 24) }, completion: { _ in self.removeFromSuperview() })
    }
}

// MARK: Preparo em andamento

final class BarraDeContinuar: UIControl {
    let imagem = UIImageView(), nome = UILabel(), detalhe = UILabel()
    var toque: (() -> Void)?

    override init(frame: CGRect) {
        super.init(frame: frame)
        imagem.contentMode = .scaleAspectFit
        nome.font = .systemFont(ofSize: 15, weight: .semibold)
        detalhe.font = .monospacedDigitSystemFont(ofSize: 13, weight: .regular)
        detalhe.textColor = .secondaryLabel
        let seta = UIImageView(image: UIImage(systemName: "play.fill"))
        seta.tintColor = UIColor(named: "Vermelho")
        seta.contentMode = .center
        seta.setContentHuggingPriority(.required, for: .horizontal)
        seta.setContentCompressionResistancePriority(.required, for: .horizontal)
        let textos = UIStackView(arrangedSubviews: [nome, detalhe])
        textos.axis = .vertical
        let linha = UIStackView(arrangedSubviews: [imagem, textos, seta])
        linha.alignment = .center
        linha.spacing = 10
        linha.isUserInteractionEnabled = false
        linha.translatesAutoresizingMaskIntoConstraints = false
        addSubview(linha)
        NSLayoutConstraint.activate([
            imagem.widthAnchor.constraint(equalToConstant: 36), imagem.heightAnchor.constraint(equalToConstant: 36),
            linha.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 12),
            linha.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -18),
            linha.centerYAnchor.constraint(equalTo: centerYAnchor)
        ])
        isAccessibilityElement = true
        accessibilityTraits = .button
        addAction(UIAction { [weak self] _ in self?.toque?() }, for: .touchUpInside)
    }
    required init?(coder: NSCoder) { fatalError() }
    override func accessibilityActivate() -> Bool { toque?(); return true }
}

// MARK: Controles dentro da página

struct Controle {
    var id = "", tipo = "", quadro = CGRect.zero
    var opcoes: [String] = [], marcada = -1
    var ligado = false, rotulo = ""
    var dica = "", texto = "", digitado = false, pronto = false
    var estilo = "", simbolo = "", perigo = false, passa = false, fonte: CGFloat = 17

    init?(_ d: Any?) {
        guard let d = d as? [String: Any], let id = d["id"] as? String, let tipo = d["tipo"] as? String else { return nil }
        self.id = id
        self.tipo = tipo
        let n = { (k: String) in CGFloat((d[k] as? NSNumber)?.doubleValue ?? 0) }
        quadro = CGRect(x: n("x"), y: n("y"), width: n("w"), height: n("h"))
        opcoes = (d["opcoes"] as? [Any] ?? []).compactMap { $0 as? String }
        marcada = (d["marcada"] as? NSNumber)?.intValue ?? -1
        ligado = d["ligado"] as? Bool ?? false
        rotulo = d["rotulo"] as? String ?? ""
        dica = d["dica"] as? String ?? ""
        texto = d["texto"] as? String ?? ""
        digitado = d["digitado"] as? Bool ?? false
        pronto = d["pronto"] as? Bool ?? false
        estilo = d["estilo"] as? String ?? ""
        simbolo = d["simbolo"] as? String ?? ""
        perigo = d["perigo"] as? Bool ?? false
        passa = d["passa"] as? Bool ?? false
        if n("fonte") > 0 { fonte = n("fonte") }
    }

    /// O que muda a aparência do botão. O lugar fica de fora.
    var cara: String { [estilo, simbolo, texto, "\(perigo)", "\(fonte)"].joined(separator: "|") }
}

/// Botão do iOS dentro da página. Os principais têm cor cheia e os neutros são de vidro.
final class BotaoNaPagina: UIButton {
    private var cara = ""

    func mostra(_ c: Controle) {
        isEnabled = c.ligado
        isUserInteractionEnabled = !c.passa
        accessibilityLabel = c.rotulo.isEmpty ? c.texto : c.rotulo
        guard cara != c.cara else { return }
        cara = c.cara
        var e: UIButton.Configuration
        let destaque = c.estilo == "principal" || c.estilo == "marcado"
        if c.estilo == "texto" { e = .plain() }
        else if destaque { e = .filled() }   // cor cheia: no vidro colorido o texto perde contraste
        else if #available(iOS 26.0, *) { e = .glass() }
        else { e = .gray() }
        switch c.estilo {
        case "principal": e.baseBackgroundColor = vermelhoCheio; e.baseForegroundColor = .white
        case "marcado": e.baseBackgroundColor = UIColor(red: 1, green: 0.886, blue: 0.541, alpha: 1); e.baseForegroundColor = UIColor(red: 0.165, green: 0.086, blue: 0.071, alpha: 1)
        case "texto": e.baseForegroundColor = c.perigo ? .systemRed : (UIColor(named: "Vermelho") ?? vermelhoCheio)
        default: e.baseForegroundColor = c.perigo ? .systemRed : .label
        }
        e.cornerStyle = .capsule
        e.contentInsets = NSDirectionalEdgeInsets(top: 0, leading: 8, bottom: 0, trailing: 8)
        e.titleLineBreakMode = .byTruncatingTail
        var t = AttributeContainer()
        t.font = .systemFont(ofSize: c.fonte, weight: .semibold)
        e.attributedTitle = AttributedString(c.texto, attributes: t)
        if !c.simbolo.isEmpty {
            e.image = UIImage(systemName: c.simbolo)
            e.imagePadding = 7
            e.preferredSymbolConfigurationForImage = .init(pointSize: c.fonte - 1, weight: .semibold)
        }
        configuration = e
    }
}

/// Seletor, chave e campo de busca do iOS, postos na rolagem da página, no lugar que ela reserva.
final class Controles: NSObject, UITextFieldDelegate {
    /// Com o atraso, dá para começar a rolar com o dedo em cima de um botão.
    weak var rolagem: UIScrollView? { didSet { rolagem?.delaysContentTouches = true } }
    var mudou: ((String, Any) -> Void)?
    var enviou: ((String) -> Void)?
    private var vistas: [String: UIView] = [:]
    private var enviado: String?

    func foca(_ id: String) { vistas[id]?.becomeFirstResponder() }

    func mostra(_ lista: [Controle]) {
        guard let rolagem else { return }
        let ids = Set(lista.map(\.id))
        for (id, v) in vistas where !ids.contains(id) { v.removeFromSuperview(); vistas[id] = nil }
        for c in lista {
            let v = vistas[c.id] ?? cria(c)
            if v.superview !== rolagem { rolagem.addSubview(v) }
            vistas[c.id] = v
            atualiza(v, c)
        }
    }

    private func cria(_ c: Controle) -> UIView {
        let id = c.id
        switch c.tipo {
        case "seletor":
            let s = UISegmentedControl()
            s.selectedSegmentTintColor = vermelhoCheio
            s.setTitleTextAttributes([.font: UIFont.systemFont(ofSize: 15, weight: .medium), .foregroundColor: UIColor.label], for: .normal)
            s.setTitleTextAttributes([.font: UIFont.systemFont(ofSize: 15, weight: .semibold), .foregroundColor: UIColor.white], for: .selected)
            s.apportionsSegmentWidthsByContent = true
            s.addAction(UIAction { [weak self, weak s] _ in if let s { self?.mudou?(id, s.selectedSegmentIndex) } }, for: .valueChanged)
            return s
        case "chave":
            let s = UISwitch()
            s.onTintColor = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.184, green: 0.541, blue: 0.345, alpha: 1) : UIColor(red: 0.09, green: 0.4, blue: 0.247, alpha: 1) }
            s.addAction(UIAction { [weak self, weak s] _ in if let s { self?.mudou?(id, s.isOn) } }, for: .valueChanged)
            return s
        case "botao":
            let b = BotaoNaPagina(type: .system)
            b.accessibilityIdentifier = id
            b.addAction(UIAction { [weak self] _ in self?.mudou?(id, true) }, for: .touchUpInside)
            return b
        default:
            let f = UISearchTextField()
            f.delegate = self
            f.accessibilityIdentifier = id
            f.autocorrectionType = .no
            f.addAction(UIAction { [weak self, weak f] _ in
                guard let self, let f else { return }
                if let e = self.enviado, e == f.text { return }
                self.enviado = nil
                self.mudou?(id, f.text ?? "")
            }, for: .editingChanged)
            return f
        }
    }

    private func atualiza(_ v: UIView, _ c: Controle) {
        if let s = v as? UISegmentedControl {
            let atuais = (0..<s.numberOfSegments).map { s.titleForSegment(at: $0) ?? "" }
            if atuais != c.opcoes {
                s.removeAllSegments()
                for (i, o) in c.opcoes.enumerated() { s.insertSegment(withTitle: o, at: i, animated: false) }
            }
            let i = c.marcada < 0 ? UISegmentedControl.noSegment : c.marcada
            if s.selectedSegmentIndex != i { s.selectedSegmentIndex = i }
            poe(s, c.quadro)
        } else if let s = v as? UISwitch {
            s.accessibilityLabel = c.rotulo
            if s.isOn != c.ligado { s.setOn(c.ligado, animated: s.window != nil) }
            let t = s.intrinsicContentSize
            poe(s, CGRect(x: c.quadro.maxX - t.width, y: c.quadro.midY - t.height / 2, width: t.width, height: t.height))
        } else if let f = v as? UISearchTextField {
            if f.placeholder != c.dica { f.placeholder = c.dica }
            f.returnKeyType = c.pronto ? .done : .search
            // Só troca o texto quando a mudança veio da página, para não atropelar quem digita.
            if !c.digitado { if f.text != c.texto { f.text = c.texto }; enviado = nil }
            poe(f, c.quadro)
        } else if let b = v as? BotaoNaPagina {
            UIView.performWithoutAnimation { b.mostra(c) }
            poe(b, c.quadro)
        }
    }

    private func poe(_ v: UIView, _ q: CGRect) {
        if v.frame != q { UIView.performWithoutAnimation { v.frame = q; v.layoutIfNeeded() } }
    }

    func textFieldShouldReturn(_ f: UITextField) -> Bool {
        guard f.returnKeyType == .done, let id = f.accessibilityIdentifier else { f.resignFirstResponder(); return true }
        // Aceita a palavra que o teclado ainda sugere e só então envia. Um aviso atrasado do mesmo texto não conta:
        // ele poria de volta no campo o item que acabou de entrar.
        f.unmarkText()
        mudou?(id, f.text ?? "")
        enviado = f.text
        enviou?(id)
        return false
    }
}
