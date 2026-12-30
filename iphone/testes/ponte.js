const erros = [], confere = (nome, ok) => { if(!ok) erros.push(nome) };
confere('receitas carregadas', RECIPES.length > 100);
const cv = document.createElement('canvas'); cv.width = cv.height = 40;
const foto = await new Promise(r=>cv.toBlob(r, 'image/jpeg'));
await PH.put('hteste1', foto);
const volta = await PH.get('hteste1');
confere('foto salva', volta && volta.size===foto.size);
await PH.del('hteste1');
confere('foto apagada', !(await PH.get('hteste1')));
confere('sem link do site ao compartilhar', !recipeText(RECIPES[0]).includes('://'));
confere('fonte', document.fonts.check('20px Caprasimo'));
confere('área segura', getComputedStyle(document.documentElement).getPropertyValue('--safe-t') !== '');

requestWake(); releaseWake(); haptic(1);
return erros.length ? 'FALHOU: ' + erros.join(', ') : 'ponte certa';
