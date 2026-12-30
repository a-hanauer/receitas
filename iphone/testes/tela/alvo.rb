# Acrescenta ao projeto o alvo dos testes de tela. Só roda no GitHub Actions: o projeto salvo não tem testes.
require 'xcodeproj'
projeto = Xcodeproj::Project.open('ios/App/App.xcodeproj')
app = projeto.targets.find { |t| t.name == 'App' }
alvo = projeto.new_target(:ui_test_bundle, 'Tela', :ios, '16.0')
alvo.add_dependency(app)
alvo.add_file_references(%w[AlarmeTests NavegacaoTests].map { |n| projeto.main_group.new_file(File.expand_path("#{n}.swift", __dir__)) })
alvo.build_configurations.each do |c|
  c.build_settings.merge!('TEST_TARGET_NAME' => 'App', 'PRODUCT_BUNDLE_IDENTIFIER' => 'app.receitas.testes',
                          'GENERATE_INFOPLIST_FILE' => 'YES', 'SWIFT_VERSION' => '5.0', 'PRODUCT_NAME' => '$(TARGET_NAME)')
end
projeto.save
esquema = Xcodeproj::XCScheme.new
esquema.configure_with_targets(app, alvo)
esquema.save_as(projeto.path, 'App', true)
