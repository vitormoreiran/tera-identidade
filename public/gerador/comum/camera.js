/* camera.js — a câmera comum das ferramentas (Matéria, Cromática e Sala).

   Uma língua só para a câmera, a mesma em todas:

     Distância focal   em mm, sobre um sensor de 36 mm medido no lado maior do
                       quadro — o "Auto" do Blender. Ao lado, o campo de visão
                       desse lado, em graus. Fecha o quadro sem mudar a relação
                       entre os planos.
     Distância         o quanto a câmera está longe do que ela olha; maior é
                       mais longe. Anda com a câmera e muda a relação entre os
                       planos (distância focal ≠ distância).
     Giro              o ângulo para os lados, em graus.
     Inclinação        o ângulo para cima e para baixo, em graus; negativo olha
                       para baixo.
     Horizonte         o quanto o quadro tomba, em graus.
     Altura, Lateral   onde a câmera está, sem girar.
     Plano parado      o plano que não se mexe quando a câmera se mexe.

   Cada ferramenta mostra só o que faz sentido nela; quando mostra, é com este
   nome e nesta unidade. Aqui ficam as contas que as três dividem. */

(function () {
  "use strict";
  const SENSOR = 36;
  const tanDaLente = mm => SENSOR / 2 / mm;          // tangente do meio campo, no lado maior
  const lenteDoTan = t => SENSOR / 2 / t;
  const campo = mm => 2 * Math.atan(tanDaLente(mm)) * 180 / Math.PI;
  const num = (v, casas) => v.toFixed(casas).replace(".", ",").replace(/^-/, "−");
  // "35 mm · 54,4°": a distância focal e o campo de visão do lado maior
  const texto = mm => num(mm, mm < 10 ? 1 : 0) + " mm · " + num(campo(mm), 1) + "°";
  window.TeraCamera = {SENSOR, tanDaLente, lenteDoTan, campo, num, texto};
})();
