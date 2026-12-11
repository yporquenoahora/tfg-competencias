# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: capturas-grupo.spec.js >> Monitorización grupal y gestión del alumnado
- Location: tests\capturas-grupo.spec.js:45:1

# Error details

```
Error: locator.click: Error: strict mode violation: locator('section.panel').filter({ has: getByRole('heading', { name: 'Mapa del aula', exact: true }) }).getByRole('button', { name: /Ver ficha de Estudiante 02/ }) resolved to 2 elements:
    1) <button type="button" class="secundario ficha svelte-15je7sb" aria-label="Ver ficha de Estudiante 02 (DEMO-002)">Ficha</button> aka getByRole('button', { name: 'Ver ficha de Estudiante 02 (' })
    2) <button type="button" class="secundario ficha svelte-15je7sb" aria-label="Ver ficha de Estudiante 02 · DAW1 (DEMO-DAW1-02)">Ficha</button> aka getByRole('button', { name: 'Ver ficha de Estudiante 02 ·' })

Call log:
  - waiting for locator('section.panel').filter({ has: getByRole('heading', { name: 'Mapa del aula', exact: true }) }).getByRole('button', { name: /Ver ficha de Estudiante 02/ })

```

# Page snapshot

```yaml
- main [ref=e3]:
  - generic [ref=e4]:
    - navigation "Navegación principal" [ref=e5]:
      - generic [ref=e6]:
        - strong [ref=e7]: Competencias FP
        - generic [ref=e8]: Panel de seguimiento docente
      - button "Dificultades" [ref=e9] [cursor=pointer]
      - button "Curso · Evolución" [ref=e10] [cursor=pointer]
      - button "Alumno" [ref=e11] [cursor=pointer]
      - button "Grupo" [ref=e12] [cursor=pointer]
      - button "Catálogo" [ref=e13] [cursor=pointer]
      - button "Módulos" [ref=e14] [cursor=pointer]
    - generic [ref=e15]:
      - generic [ref=e16]:
        - generic [ref=e17]:
          - heading "Grupo" [level=1] [ref=e18]
          - paragraph [ref=e19]: Consulta las dificultades observadas en el grupo y abre el seguimiento de cada alumno.
        - generic [ref=e20]:
          - generic [ref=e21]:
            - generic [ref=e22]: Grupo actual
            - combobox "Grupo actual" [ref=e23]:
              - option "1º DAW A · 2026/2027" [selected]
              - option "2 DAM B · 2026/2027"
              - option "1.º ASIR A · Recorridos · Demo · 2026/2027"
              - option "1.º DAM A · Recorridos · Demo · 2026/2027"
              - option "1.º DAW A · Recorridos · Demo · 2026/2027"
              - option "2.º DAM A · Recorridos · Demo · 2026/2027"
              - option "2.º DAM B · Recorridos · Demo · 2026/2027"
              - option "1.º ASIR A · Curso completo · Demo · 2026/2027"
              - option "1.º DAM A · Curso completo · Demo · 2026/2027"
              - option "1.º DAW A · Curso completo · Demo · 2026/2027"
              - option "2.º DAM A · Curso completo · Demo · 2026/2027"
              - option "2.º DAM B · Curso completo · Demo · 2026/2027"
              - option "1.º ASIR A · UT LM · Demo · 2026/2027"
              - option "1.º DAM A · UT LM · Demo · 2026/2027"
              - option "1.º DAW A · UT LM · Demo · 2026/2027"
          - generic [ref=e24]:
            - generic [ref=e25]: Módulo activo
            - combobox "Módulo activo" [ref=e26]:
              - option "Lenguajes de Marcas" [selected]
              - option "Bases de Datos"
          - button "Nuevo grupo" [ref=e27] [cursor=pointer]
          - button "Añadir módulo" [ref=e28] [cursor=pointer]
      - navigation "Vistas del grupo" [ref=e29]:
        - button "Monitorización" [ref=e30] [cursor=pointer]
        - button "Perfiles y evaluación" [ref=e31] [cursor=pointer]
        - button "Aula y matrículas" [active] [pressed] [ref=e32] [cursor=pointer]
        - button "Datos de grupo y módulo" [ref=e33] [cursor=pointer]
      - generic [ref=e34]:
        - generic [ref=e35]:
          - heading "Mapa del aula" [level=2] [ref=e36]
          - button "Ver bajas (12)" [ref=e37] [cursor=pointer]
          - generic [ref=e38]:
            - generic [ref=e39]:
              - text: Buscar por nombre o código
              - searchbox "Buscar por nombre o código" [ref=e40]
            - button "Seleccionar visibles" [ref=e41] [cursor=pointer]
            - button "Limpiar selección" [disabled] [ref=e42]
          - generic [ref=e43]:
            - text: Seleccionar desde un CSV ya importado
            - button "Seleccionar desde un CSV ya importado" [ref=e44]
          - generic "Asientos del grupo" [ref=e45]:
            - generic [ref=e46]:
              - generic "Ana García · CSV001" [ref=e47] [cursor=pointer]:
                - checkbox "Ana García CSV001" [ref=e48]
                - strong [ref=e49]: Ana García
                - generic [ref=e50]: CSV001
              - button "Ver ficha de Ana García (CSV001)" [ref=e51] [cursor=pointer]: Ficha
            - generic [ref=e52]:
              - generic "Lucía Martín · CSV002" [ref=e53] [cursor=pointer]:
                - checkbox "Lucía Martín CSV002" [ref=e54]
                - strong [ref=e55]: Lucía Martín
                - generic [ref=e56]: CSV002
              - button "Ver ficha de Lucía Martín (CSV002)" [ref=e57] [cursor=pointer]: Ficha
            - generic [ref=e58]:
              - generic "Carmen López · CSV003" [ref=e59] [cursor=pointer]:
                - checkbox "Carmen López CSV003" [ref=e60]
                - strong [ref=e61]: Carmen López
                - generic [ref=e62]: CSV003
              - button "Ver ficha de Carmen López (CSV003)" [ref=e63] [cursor=pointer]: Ficha
            - generic [ref=e64]:
              - generic "Elena Ruiz · CSV004" [ref=e65] [cursor=pointer]:
                - checkbox "Elena Ruiz CSV004" [ref=e66]
                - strong [ref=e67]: Elena Ruiz
                - generic [ref=e68]: CSV004
              - button "Ver ficha de Elena Ruiz (CSV004)" [ref=e69] [cursor=pointer]: Ficha
            - generic [ref=e70]:
              - generic "Estudiante 01 · DEMO-001" [ref=e71] [cursor=pointer]:
                - checkbox "Estudiante 01 DEMO-001" [ref=e72]
                - strong [ref=e73]: Estudiante 01
                - generic [ref=e74]: DEMO-001
              - button "Ver ficha de Estudiante 01 (DEMO-001)" [ref=e75] [cursor=pointer]: Ficha
            - generic [ref=e76]:
              - generic "Estudiante 02 · DEMO-002" [ref=e77] [cursor=pointer]:
                - checkbox "Estudiante 02 DEMO-002" [ref=e78]
                - strong [ref=e79]: Estudiante 02
                - generic [ref=e80]: DEMO-002
              - button "Ver ficha de Estudiante 02 (DEMO-002)" [ref=e81] [cursor=pointer]: Ficha
            - generic [ref=e82]:
              - generic "Estudiante 03 · DEMO-003" [ref=e83] [cursor=pointer]:
                - checkbox "Estudiante 03 DEMO-003" [ref=e84]
                - strong [ref=e85]: Estudiante 03
                - generic [ref=e86]: DEMO-003
              - button "Ver ficha de Estudiante 03 (DEMO-003)" [ref=e87] [cursor=pointer]: Ficha
            - generic [ref=e88]:
              - generic "Estudiante 04 · DEMO-004" [ref=e89] [cursor=pointer]:
                - checkbox "Estudiante 04 DEMO-004" [ref=e90]
                - strong [ref=e91]: Estudiante 04
                - generic [ref=e92]: DEMO-004
              - button "Ver ficha de Estudiante 04 (DEMO-004)" [ref=e93] [cursor=pointer]: Ficha
            - generic [ref=e94]:
              - generic "Estudiante 05 · DEMO-005" [ref=e95] [cursor=pointer]:
                - checkbox "Estudiante 05 DEMO-005" [ref=e96]
                - strong [ref=e97]: Estudiante 05
                - generic [ref=e98]: DEMO-005
              - button "Ver ficha de Estudiante 05 (DEMO-005)" [ref=e99] [cursor=pointer]: Ficha
            - generic [ref=e100]:
              - generic "Estudiante 06 · DEMO-006" [ref=e101] [cursor=pointer]:
                - checkbox "Estudiante 06 DEMO-006" [ref=e102]
                - strong [ref=e103]: Estudiante 06
                - generic [ref=e104]: DEMO-006
              - button "Ver ficha de Estudiante 06 (DEMO-006)" [ref=e105] [cursor=pointer]: Ficha
            - generic [ref=e106]:
              - generic "Estudiante 07 · DEMO-007" [ref=e107] [cursor=pointer]:
                - checkbox "Estudiante 07 DEMO-007" [ref=e108]
                - strong [ref=e109]: Estudiante 07
                - generic [ref=e110]: DEMO-007
              - button "Ver ficha de Estudiante 07 (DEMO-007)" [ref=e111] [cursor=pointer]: Ficha
            - generic [ref=e112]:
              - generic "Estudiante 08 · DEMO-008" [ref=e113] [cursor=pointer]:
                - checkbox "Estudiante 08 DEMO-008" [ref=e114]
                - strong [ref=e115]: Estudiante 08
                - generic [ref=e116]: DEMO-008
              - button "Ver ficha de Estudiante 08 (DEMO-008)" [ref=e117] [cursor=pointer]: Ficha
            - generic [ref=e118]:
              - generic "Estudiante 09 · DEMO-009" [ref=e119] [cursor=pointer]:
                - checkbox "Estudiante 09 DEMO-009" [ref=e120]
                - strong [ref=e121]: Estudiante 09
                - generic [ref=e122]: DEMO-009
              - button "Ver ficha de Estudiante 09 (DEMO-009)" [ref=e123] [cursor=pointer]: Ficha
            - generic [ref=e124]:
              - generic "Estudiante 10 · DEMO-010" [ref=e125] [cursor=pointer]:
                - checkbox "Estudiante 10 DEMO-010" [ref=e126]
                - strong [ref=e127]: Estudiante 10
                - generic [ref=e128]: DEMO-010
              - button "Ver ficha de Estudiante 10 (DEMO-010)" [ref=e129] [cursor=pointer]: Ficha
            - generic [ref=e130]:
              - generic "Estudiante 11 · DEMO-011" [ref=e131] [cursor=pointer]:
                - checkbox "Estudiante 11 DEMO-011" [ref=e132]
                - strong [ref=e133]: Estudiante 11
                - generic [ref=e134]: DEMO-011
              - button "Ver ficha de Estudiante 11 (DEMO-011)" [ref=e135] [cursor=pointer]: Ficha
            - generic [ref=e136]:
              - generic "Estudiante 12 · DEMO-012" [ref=e137] [cursor=pointer]:
                - checkbox "Estudiante 12 DEMO-012" [ref=e138]
                - strong [ref=e139]: Estudiante 12
                - generic [ref=e140]: DEMO-012
              - button "Ver ficha de Estudiante 12 (DEMO-012)" [ref=e141] [cursor=pointer]: Ficha
            - generic [ref=e142]:
              - generic "Estudiante 13 · DEMO-013" [ref=e143] [cursor=pointer]:
                - checkbox "Estudiante 13 DEMO-013" [ref=e144]
                - strong [ref=e145]: Estudiante 13
                - generic [ref=e146]: DEMO-013
              - button "Ver ficha de Estudiante 13 (DEMO-013)" [ref=e147] [cursor=pointer]: Ficha
            - generic [ref=e148]:
              - generic "Estudiante 14 · DEMO-014" [ref=e149] [cursor=pointer]:
                - checkbox "Estudiante 14 DEMO-014" [ref=e150]
                - strong [ref=e151]: Estudiante 14
                - generic [ref=e152]: DEMO-014
              - button "Ver ficha de Estudiante 14 (DEMO-014)" [ref=e153] [cursor=pointer]: Ficha
            - generic [ref=e154]:
              - generic "Estudiante 15 · DEMO-015" [ref=e155] [cursor=pointer]:
                - checkbox "Estudiante 15 DEMO-015" [ref=e156]
                - strong [ref=e157]: Estudiante 15
                - generic [ref=e158]: DEMO-015
              - button "Ver ficha de Estudiante 15 (DEMO-015)" [ref=e159] [cursor=pointer]: Ficha
            - generic [ref=e160]:
              - generic "Estudiante 16 · DEMO-016" [ref=e161] [cursor=pointer]:
                - checkbox "Estudiante 16 DEMO-016" [ref=e162]
                - strong [ref=e163]: Estudiante 16
                - generic [ref=e164]: DEMO-016
              - button "Ver ficha de Estudiante 16 (DEMO-016)" [ref=e165] [cursor=pointer]: Ficha
            - generic [ref=e166]:
              - generic "Estudiante 17 · DEMO-017" [ref=e167] [cursor=pointer]:
                - checkbox "Estudiante 17 DEMO-017" [ref=e168]
                - strong [ref=e169]: Estudiante 17
                - generic [ref=e170]: DEMO-017
              - button "Ver ficha de Estudiante 17 (DEMO-017)" [ref=e171] [cursor=pointer]: Ficha
            - generic [ref=e172]:
              - generic "Estudiante 18 · DEMO-018" [ref=e173] [cursor=pointer]:
                - checkbox "Estudiante 18 DEMO-018" [ref=e174]
                - strong [ref=e175]: Estudiante 18
                - generic [ref=e176]: DEMO-018
              - button "Ver ficha de Estudiante 18 (DEMO-018)" [ref=e177] [cursor=pointer]: Ficha
            - generic [ref=e178]:
              - generic "Estudiante 19 · DEMO-019" [ref=e179] [cursor=pointer]:
                - checkbox "Estudiante 19 DEMO-019" [ref=e180]
                - strong [ref=e181]: Estudiante 19
                - generic [ref=e182]: DEMO-019
              - button "Ver ficha de Estudiante 19 (DEMO-019)" [ref=e183] [cursor=pointer]: Ficha
            - generic [ref=e184]:
              - generic "Estudiante 20 · DEMO-020" [ref=e185] [cursor=pointer]:
                - checkbox "Estudiante 20 DEMO-020" [ref=e186]
                - strong [ref=e187]: Estudiante 20
                - generic [ref=e188]: DEMO-020
              - button "Ver ficha de Estudiante 20 (DEMO-020)" [ref=e189] [cursor=pointer]: Ficha
            - generic [ref=e190]:
              - generic "Estudiante 01 · DAW1 · DEMO-DAW1-01" [ref=e191] [cursor=pointer]:
                - checkbox "Estudiante 01 · DAW1 DEMO-DAW1-01" [ref=e192]
                - strong [ref=e193]: Estudiante 01 · DAW1
                - generic [ref=e194]: DEMO-DAW1-01
              - button "Ver ficha de Estudiante 01 · DAW1 (DEMO-DAW1-01)" [ref=e195] [cursor=pointer]: Ficha
            - generic [ref=e196]:
              - generic "Estudiante 02 · DAW1 · DEMO-DAW1-02" [ref=e197] [cursor=pointer]:
                - checkbox "Estudiante 02 · DAW1 DEMO-DAW1-02" [ref=e198]
                - strong [ref=e199]: Estudiante 02 · DAW1
                - generic [ref=e200]: DEMO-DAW1-02
              - button "Ver ficha de Estudiante 02 · DAW1 (DEMO-DAW1-02)" [ref=e201] [cursor=pointer]: Ficha
            - generic [ref=e202]:
              - generic "Estudiante 03 · DAW1 · DEMO-DAW1-03" [ref=e203] [cursor=pointer]:
                - checkbox "Estudiante 03 · DAW1 DEMO-DAW1-03" [ref=e204]
                - strong [ref=e205]: Estudiante 03 · DAW1
                - generic [ref=e206]: DEMO-DAW1-03
              - button "Ver ficha de Estudiante 03 · DAW1 (DEMO-DAW1-03)" [ref=e207] [cursor=pointer]: Ficha
            - generic [ref=e208]:
              - generic "Estudiante 04 · DAW1 · DEMO-DAW1-04" [ref=e209] [cursor=pointer]:
                - checkbox "Estudiante 04 · DAW1 DEMO-DAW1-04" [ref=e210]
                - strong [ref=e211]: Estudiante 04 · DAW1
                - generic [ref=e212]: DEMO-DAW1-04
              - button "Ver ficha de Estudiante 04 · DAW1 (DEMO-DAW1-04)" [ref=e213] [cursor=pointer]: Ficha
            - generic [ref=e214]:
              - generic "Estudiante 05 · DAW1 · DEMO-DAW1-05" [ref=e215] [cursor=pointer]:
                - checkbox "Estudiante 05 · DAW1 DEMO-DAW1-05" [ref=e216]
                - strong [ref=e217]: Estudiante 05 · DAW1
                - generic [ref=e218]: DEMO-DAW1-05
              - button "Ver ficha de Estudiante 05 · DAW1 (DEMO-DAW1-05)" [ref=e219] [cursor=pointer]: Ficha
            - generic [ref=e220]:
              - generic "Estudiante 06 · DAW1 · DEMO-DAW1-06" [ref=e221] [cursor=pointer]:
                - checkbox "Estudiante 06 · DAW1 DEMO-DAW1-06" [ref=e222]
                - strong [ref=e223]: Estudiante 06 · DAW1
                - generic [ref=e224]: DEMO-DAW1-06
              - button "Ver ficha de Estudiante 06 · DAW1 (DEMO-DAW1-06)" [ref=e225] [cursor=pointer]: Ficha
            - generic [ref=e226]:
              - generic "Estudiante 07 · DAW1 · DEMO-DAW1-07" [ref=e227] [cursor=pointer]:
                - checkbox "Estudiante 07 · DAW1 DEMO-DAW1-07" [ref=e228]
                - strong [ref=e229]: Estudiante 07 · DAW1
                - generic [ref=e230]: DEMO-DAW1-07
              - button "Ver ficha de Estudiante 07 · DAW1 (DEMO-DAW1-07)" [ref=e231] [cursor=pointer]: Ficha
            - generic [ref=e232]:
              - generic "Estudiante 08 · DAW1 · DEMO-DAW1-08" [ref=e233] [cursor=pointer]:
                - checkbox "Estudiante 08 · DAW1 DEMO-DAW1-08" [ref=e234]
                - strong [ref=e235]: Estudiante 08 · DAW1
                - generic [ref=e236]: DEMO-DAW1-08
              - button "Ver ficha de Estudiante 08 · DAW1 (DEMO-DAW1-08)" [ref=e237] [cursor=pointer]: Ficha
          - generic [ref=e238]:
            - strong [ref=e239]: 0 seleccionados
            - generic [ref=e240]:
              - text: Acción
              - combobox "Acción" [ref=e241]:
                - option "Trasladar a otro grupo" [selected]
                - option "Dar de baja"
                - option "Retirar matrícula creada por error"
            - generic [ref=e242]:
              - text: Trasladar al grupo
              - combobox "Trasladar al grupo" [ref=e243]:
                - option "Selecciona un destino" [selected]
                - option "2 DAM B"
                - option "1.º ASIR A · Recorridos · Demo"
                - option "1.º DAM A · Recorridos · Demo"
                - option "1.º DAW A · Recorridos · Demo"
                - option "2.º DAM A · Recorridos · Demo"
                - option "2.º DAM B · Recorridos · Demo"
                - option "1.º ASIR A · Curso completo · Demo"
                - option "1.º DAM A · Curso completo · Demo"
                - option "1.º DAW A · Curso completo · Demo"
                - option "2.º DAM A · Curso completo · Demo"
                - option "2.º DAM B · Curso completo · Demo"
                - option "1.º ASIR A · UT LM · Demo"
                - option "1.º DAM A · UT LM · Demo"
                - option "1.º DAW A · UT LM · Demo"
            - button "Revisar acción" [disabled] [ref=e244]
        - generic [ref=e245]:
          - heading "Importar estudiantes" [level=3] [ref=e246]
          - paragraph [ref=e247]: Selecciona un CSV con las columnas codigo y nombre.
          - button "Choose File" [ref=e248]
          - button "Importar al grupo" [disabled] [ref=e249] [cursor=pointer]
```

# Test source

```ts
  186 | 
  187 |     if (await limpiar.isVisible() && await limpiar.isEnabled()) {
  188 |       await limpiar.click();
  189 |     }
  190 | 
  191 |     const alumno2 = perfiles.locator(
  192 |       'input[type="checkbox"][value="2"]'
  193 |     );
  194 | 
  195 |     const alumno3 = perfiles.locator(
  196 |       'input[type="checkbox"][value="3"]'
  197 |     );
  198 | 
  199 |     await alumno2.check();
  200 |     await alumno3.check();
  201 | 
  202 |     const indicador = page.locator('#bloque-indicador');
  203 | 
  204 |     const opciones = await indicador.locator('option')
  205 |       .evaluateAll(elementos =>
  206 |         elementos.map(e => ({
  207 |           value: e.value,
  208 |           label: e.textContent.trim()
  209 |         }))
  210 |       );
  211 | 
  212 |     const elegido = opciones.find(o =>
  213 |       o.label.includes('Identifica las tareas necesarias')
  214 |     ) || opciones.find(o => o.value !== '');
  215 | 
  216 |     expect(elegido).toBeTruthy();
  217 | 
  218 |     await indicador.selectOption(elegido.value);
  219 | 
  220 |     await page.locator('#bloque-nivel').selectOption('2');
  221 | 
  222 |     await page.locator('#bloque-observacion').fill(
  223 |       'Necesita apoyo para organizar las tareas antes de iniciar la actividad.'
  224 |     );
  225 | 
  226 |     await perfiles.getByRole('button', {
  227 |       name: 'Revisar valoración en bloque',
  228 |       exact: true
  229 |     }).click();
  230 | 
  231 |     const confirmacion = perfiles.locator(
  232 |       'section[aria-label="Confirmar valoración"]'
  233 |     );
  234 | 
  235 |     await expect(confirmacion).toBeVisible();
  236 | 
  237 |     await expect(confirmacion.getByRole('heading', {
  238 |       name: 'Confirmar 2 valoraciones',
  239 |       exact: true
  240 |     })).toBeVisible();
  241 | 
  242 |     await capturar(
  243 |       page,
  244 |       'CAP06B_valoracion_colectiva',
  245 |       confirmacion
  246 |     );
  247 | 
  248 |     // Se cancela la confirmación sin guardar.
  249 |     await confirmacion.getByRole('button', {
  250 |       name: 'Editar selección',
  251 |       exact: true
  252 |     }).click();
  253 |   });
  254 | 
  255 |   await test.step('CAP19 - Mapa del aula', async () => {
  256 |     await pestana(page, 'Aula y matrículas');
  257 | 
  258 |     const aula = page.locator('section.panel')
  259 |       .filter({
  260 |         has: page.getByRole('heading', {
  261 |           name: 'Mapa del aula',
  262 |           exact: true
  263 |         })
  264 |       });
  265 | 
  266 |     await capturar(
  267 |       page,
  268 |       'CAP19_mapa_aula',
  269 |       aula
  270 |     );
  271 |   });
  272 | 
  273 |   await test.step('CAP19A - Gestión de matrículas', async () => {
  274 |     const aula = page.locator('section.panel')
  275 |       .filter({
  276 |         has: page.getByRole('heading', {
  277 |           name: 'Mapa del aula',
  278 |           exact: true
  279 |         })
  280 |       });
  281 | 
  282 |     const ficha = aula.getByRole('button', {
  283 |       name: /Ver ficha de Estudiante 02/
  284 |     });
  285 | 
> 286 |     await ficha.click();
      |                 ^ Error: locator.click: Error: strict mode violation: locator('section.panel').filter({ has: getByRole('heading', { name: 'Mapa del aula', exact: true }) }).getByRole('button', { name: /Ver ficha de Estudiante 02/ }) resolved to 2 elements:
  287 | 
  288 |     await expect(
  289 |       aula.locator('#nombre-visible-alumno')
  290 |     ).toBeVisible();
  291 | 
  292 |     await capturar(
  293 |       page,
  294 |       'CAP19A_gestion_matriculas',
  295 |       aula
  296 |     );
  297 | 
  298 |     // No se cambia el nombre ni la matrícula.
  299 |   });
  300 | });
  301 | 
```