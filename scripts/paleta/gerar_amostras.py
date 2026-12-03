import json, os, sys
AQUI = os.path.dirname(os.path.abspath(sys.argv[1]))
G = json.load(open(sys.argv[1], encoding='utf8'))
dados = json.dumps([[g, [[n, [float(x) for x in cmyk.split('/')]] for n, hx, rgb, cmyk in cs]] for g, cs in G], ensure_ascii=False)
js = r'''#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
var base = new File($.fileName).parent.fsName;
var G = DADOS;
function cmyk(v) { var c = new CMYKColor(); c.cyan = v[0]; c.magenta = v[1]; c.yellow = v[2]; c.black = v[3]; return c; }
var pre = new DocumentPreset(); pre.colorMode = DocumentColorSpace.CMYK; pre.width = 1260; pre.height = 520; pre.units = RulerUnits.Points;
var doc = app.documents.addDocument("Print", pre), log = [];
try {
  // tira as amostras padrão do documento novo: fica só a paleta
  for (var k = doc.swatches.length - 1; k >= 0; k--) { try { doc.swatches[k].remove(); } catch (e) {} }
  for (var k = doc.swatchGroups.length - 1; k >= 1; k--) { try { doc.swatchGroups[k].remove(); } catch (e) {} }
  for (var k = doc.gradients.length - 1; k >= 0; k--) { try { doc.gradients[k].remove(); } catch (e) {} }
  var ab = doc.artboards[0].artboardRect, x0 = ab[0] + 40, y0 = ab[1] - 40, lado = 150, vao = 20, luzCores = [];
  for (var g = 0; g < G.length; g++) {
    var grupo = doc.swatchGroups.add(); grupo.name = G[g][0];
    for (var i = 0; i < G[g][1].length; i++) {
      var s = doc.spots.add(); s.name = G[g][1][i][0]; s.colorType = ColorModel.PROCESS; s.color = cmyk(G[g][1][i][1]);
      var sc = new SpotColor(); sc.spot = s; sc.tint = 100;
      grupo.addSpot(s);
      if (g == 1) luzCores.push(sc);
      var r = doc.pathItems.rectangle(y0 - g * (lado + 60), x0 + i * (lado + vao), lado, lado);
      r.fillColor = sc; r.stroked = true; r.strokeWidth = 0.5; r.strokeColor = cmyk([0, 0, 0, 20]);
    }
  }
  // o gradiente Luz: do rosa ao verde
  var gr = doc.gradients.add(); gr.name = "Téra Bradesco · Luz"; gr.type = GradientType.LINEAR;
  var pos = [0, 100];
  while (gr.gradientStops.length < 2) gr.gradientStops.add();
  for (var i = 0; i < 2; i++) { gr.gradientStops[i].rampPoint = pos[i]; gr.gradientStops[i].midPoint = 50; gr.gradientStops[i].color = luzCores[i]; }
  var bx = x0 + 6 * (lado + vao) + 20, bh = 2 * lado + 60;
  // a barra nasce deitada (o gradiente ocupa a largura toda, rosa à esquerda) e gira
  // -90° com o gradiente: fica de pé, o rosa no alto e o verde no pé
  var cx = bx + 70, cy = y0 - bh / 2;
  var barra = doc.pathItems.rectangle(cy + 70, cx - bh / 2, bh, 140);
  var gc = new GradientColor(); gc.gradient = gr;
  barra.fillColor = gc; barra.stroked = false;
  barra.rotate(-90);
  var f = barra.fillColor, b = barra.geometricBounds; log.push("barra " + b.join(",") + " · gradiente: ângulo " + f.angle + " · comprimento " + f.length);
  var nomes = []; for (var k = 0; k < doc.swatchGroups.length; k++) nomes.push(doc.swatchGroups[k].name + " (" + doc.swatchGroups[k].getAllSwatches().length + ")");
  log.push("amostras " + doc.swatches.length + " · grupos " + nomes.join(", ") + " · gradientes " + doc.gradients.length + " · paradas " + gr.gradientStops.length);
  var ai = new IllustratorSaveOptions(); ai.pdfCompatible = true;
  doc.saveAs(new File(base + "/tera-bradesco_paleta.ai"), ai);
} catch (e) { log.push("ERRO " + e.message + " linha " + e.line); }
finally { doc.close(SaveOptions.DONOTSAVECHANGES); }
log.join("\n");
'''.replace('DADOS', dados)
open(os.path.join(AQUI, 'amostras.jsx'), 'w', encoding='utf8').write(js)
print('ok')
