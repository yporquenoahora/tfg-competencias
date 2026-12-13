# Seguimiento de competencias transversales en Formación Profesional

Trabajo Fin de Grado de Ingeniería Informática de la Universidad Internacional de La Rioja (UNIR).

**Autora:** Aída Márquez  
**Curso académico:** 2026–2027

## Descripción

Aplicación web orientada al registro, análisis y seguimiento de competencias transversales del alumnado de Formación Profesional mediante indicadores observables, rúbricas, actividades y evidencias de aprendizaje.

El prototipo facilita la detección de dificultades individuales y compartidas, la consulta de la evolución temporal y la planificación de actuaciones de refuerzo.

Se plantea como un instrumento complementario de evaluación formativa. No sustituye los procedimientos oficiales de evaluación ni genera calificaciones curriculares.

## Demostración

- Aplicación: https://yporquenoahora.github.io/tfg-competencias/
- API REST: https://tfg-competencias-api.onrender.com/api/health
- Repositorio: https://github.com/yporquenoahora/tfg-competencias
- Instrumento de evaluación docente: https://yporquenoahora.github.io/tfg-evaluacion-docente/

**Advertencia:** el despliegue público es un prototipo académico sin autenticación ni autorización de usuarios. Debe utilizarse exclusivamente con datos sintéticos. No está preparado para almacenar información personal real del alumnado.

## Funcionalidades implementadas

- Catálogo de competencias, dimensiones e indicadores.
- Configuración de conjuntos de indicadores por impartición.
- Rúbricas y niveles de desempeño.
- Gestión de grupos, estudiantes y matrículas.
- Gestión de actividades y evidencias.
- Registro individual y en bloque de valoraciones.
- Consulta y corrección del historial de valoraciones.
- Seguimiento individual y grupal.
- Detección de dificultades y situaciones de revisión prioritaria.
- Análisis de la evolución temporal.
- Identificación de dificultades compartidas por unidades de trabajo.
- Agrupamiento de perfiles mediante K-means.
- Visualización interactiva de agrupamientos mediante D3-force.
- Vinculación opcional de indicadores con criterios de evaluación.
- Propuestas de intervención basadas en reglas.
- Gestión de planes de refuerzo.
- Programación de hitos de revisión.
- Generación de informes individuales imprimibles.

## Contexto educativo

El caso de estudio toma como referencia el módulo profesional 0373, Lenguajes de Marcas y Sistemas de Gestión de Información, presente en ciclos formativos de la familia profesional de Informática y Comunicaciones.

El modelo permite configurar otros módulos, competencias e indicadores. Los vínculos curriculares son orientativos y no establecen una equivalencia automática entre las valoraciones competenciales y las calificaciones oficiales.

## Arquitectura y tecnologías

La aplicación sigue una arquitectura cliente-servidor con comunicación mediante servicios REST y documentos JSON.

| Componente | Tecnología |
|---|---|
| Interfaz | Svelte 5 |
| Desarrollo y compilación | Vite 8 |
| Visualización interactiva | D3-force |
| Servidor | Node.js y Express 5 |
| Persistencia | PostgreSQL |
| ORM y migraciones | Prisma 7 |
| Lenguajes | JavaScript y TypeScript |
| Pruebas automatizadas | Node.js Test Runner |
| Automatización de navegador | Playwright |
| Control de versiones | Git y GitHub |
| Despliegue del cliente | GitHub Pages |
| Despliegue del servidor y base de datos | Render |

## Estructura del repositorio

```text
tfg-competencias/
├── client/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   ├── src/
│   │   ├── analisis/
│   │   └── index.js
│   ├── scripts/
│   ├── demo/
│   ├── test/
│   └── package.json
├── LICENSE
└── README.md
```

## Instalación local

### 1. Requisitos previos

- Node.js 24 LTS recomendado.
- npm.
- PostgreSQL.
- Git.

### 2. Clonar el repositorio

```bash
git clone https://github.com/yporquenoahora/tfg-competencias.git
cd tfg-competencias
```

### 3. Preparar PostgreSQL

Desde una sesión de PostgreSQL con permisos administrativos:

```sql
CREATE USER tfg_app WITH PASSWORD 'CONTRASENA_LOCAL_SEGURA';
CREATE DATABASE tfg_competencias OWNER tfg_app;
```

Utilizar credenciales propias. No incorporar contraseñas reales al repositorio.

### 4. Configurar el servidor

```bash
cd server
npm ci
```

Crear el archivo `server/.env`:

```env
DATABASE_URL="postgresql://tfg_app:CONTRASENA_LOCAL_SEGURA@localhost:5432/tfg_competencias"
PORT=3000
```

Si la contraseña contiene caracteres reservados de una URL, deben codificarse adecuadamente.

Aplicar las migraciones y generar Prisma Client:

```bash
npx prisma migrate deploy
npx prisma generate
```

### 5. Cargar datos sintéticos

Desde el directorio `server`:

```bash
node prisma/seed.js
node scripts/seed-competencias.mjs
node scripts/preparar-demo.mjs
```

Para incorporar los escenarios de análisis por unidades de trabajo:

```bash
node scripts/preparar-demo.mjs --unidades-lm
```

### 6. Iniciar el servidor

```bash
npm start
```

Comprobar la disponibilidad de la API:

http://localhost:3000/api/health

### 7. Iniciar el cliente

Desde otra terminal, situada en la raíz del repositorio:

```bash
cd client
npm ci
npm run dev
```

Abrir la dirección indicada por Vite. La configuración del proyecto utiliza la ruta base `/tfg-competencias/`.

## Escenarios de demostración

Los datos utilizados para la validación son sintéticos y representan diferentes situaciones de seguimiento docente.

### Demostración básica

```bash
node scripts/preparar-demo.mjs
```

Genera cinco grupos ficticios y observaciones correspondientes a dos quincenas.

Permite consultar situaciones de dificultad, evolución posterior, ausencia de observaciones y planes de refuerzo.

### Recorridos funcionales

```bash
node scripts/preparar-demo.mjs --recorridos
```

Genera cinco grupos de demostración con actividades, evidencias, valoraciones y refuerzos.

### Simulación de un curso académico

```bash
node scripts/preparar-demo.mjs --curso-completo
```

Genera observaciones distribuidas entre septiembre y junio para explorar la evolución temporal y comparar periodos.

### Dificultades por unidades de trabajo

```bash
node scripts/preparar-demo.mjs --unidades-lm
```

Genera tres grupos ficticios de ASIR, DAM y DAW, con veinte estudiantes por grupo y actividades distribuidas en doce unidades de trabajo.

En el escenario de referencia, el motivo «Validación y comprobación» permite explorar dificultades que afectan a treinta estudiantes y ochenta y cinco entregas de un conjunto de seiscientas ochenta entregas observadas.

Estos resultados corresponden al escenario sintético original y pueden variar si se modifican posteriormente sus datos.

Los scripts conservan los grupos de demostración que ya existen. Para reproducir las condiciones iniciales se recomienda utilizar una base de datos independiente.

## Recorrido funcional recomendado

1. Seleccionar un grupo y una impartición con datos de demostración.
2. Consultar el catálogo y el conjunto de indicadores.
3. Abrir la ficha de un estudiante con valoraciones.
4. Consultar su historial y evolución.
5. Identificar dificultades y propuestas de refuerzo.
6. Consultar el seguimiento grupal.
7. Explorar la evolución durante el curso.
8. Analizar dificultades compartidas por unidades de trabajo.
9. Consultar los referentes curriculares.
10. Generar un informe individual imprimible.

## Algoritmos de análisis

El prototipo incorpora mecanismos de análisis para:

- Clasificación de dificultades individuales.
- Agregación de observaciones por indicador.
- Comparación de valoraciones individuales.
- Comparación de periodos quincenales.
- Identificación de dificultades compartidas.
- Agrupamiento de perfiles mediante K-means.
- Generación de propuestas de intervención.

Los niveles 1 y 2 de la escala de desempeño se consideran situaciones de dificultad.

La clasificación distingue entre ausencia de evidencias, ausencia de alerta, atención inicial y revisión prioritaria.

Los resultados constituyen indicadores de apoyo a la decisión docente. No representan diagnósticos ni predicciones del rendimiento académico.

## Modelo de datos

El esquema relacional contiene 22 entidades, organizadas en torno a cuatro ámbitos:

- Catálogo y configuración competencial.
- Contexto académico, actividades y evidencias.
- Valoraciones, rúbricas e intervención.
- Referentes curriculares.

La definición completa se encuentra en `server/prisma/schema.prisma`.

Las migraciones de Prisma documentan la evolución de la estructura física de la base de datos.

## API REST

La implementación de los servicios se encuentra en `server/src/index.js`.

Ejemplos de rutas:

| Método | Ruta | Finalidad |
|---|---|---|
| GET | `/api/health` | Disponibilidad del servidor |
| GET | `/api/competencias` | Catálogo competencial |
| GET | `/api/configuraciones` | Configuraciones de seguimiento |
| GET | `/api/grupos` | Grupos académicos |
| GET | `/api/grupos/:grupoId/estudiantes` | Contexto académico del grupo |
| GET | `/api/imparticiones/:id/seguimiento` | Seguimiento grupal |
| GET | `/api/estudiantes/:id/propuestas-refuerzo` | Propuestas de intervención |
| GET | `/api/curso/atascos` | Dificultades compartidas |
| POST | `/api/indicadores/:id/criterios` | Asociación curricular |

La consulta de propuestas requiere el parámetro `imparticionId`. El análisis de dificultades compartidas requiere el parámetro `curso`.

La especificación detallada de entidades, relaciones y servicios se recoge en el anexo técnico de la memoria del TFG.

## Pruebas y validación

### Pruebas automatizadas del servidor

```bash
cd server
npm test
```

En la fase de consolidación técnica se superaron 61 pruebas automatizadas.

### Cobertura de los módulos de análisis

```bash
node --test --experimental-test-coverage --test-coverage-include="src/**/*.js" test/analisis.test.js test/periodos.test.js
```

La ejecución de referencia de las 39 pruebas de análisis obtuvo:

| Métrica | Cobertura |
|---|---:|
| Líneas | 91,67 % |
| Ramas | 98,36 % |
| Funciones | 92,31 % |

Estos porcentajes corresponden al alcance específico de dicha ejecución, no a la totalidad del sistema.

### Comprobación y compilación del cliente

```bash
cd client
npm run check
npm run build
```

### Validación complementaria

Se han realizado comprobaciones de integración REST, pruebas funcionales locales y en producción, comprobaciones de integridad referencial y pruebas de regresión.

También se ha comprobado la reproducción del modelo de persistencia en una base de datos independiente mediante las 17 migraciones existentes en la versión evaluada.

Los resultados detallados y sus limitaciones se documentan en la memoria del TFG.

## Despliegue

El cliente se publica mediante GitHub Pages.

El servidor Express y la base de datos PostgreSQL se alojan en Render.

Las credenciales de conexión se gestionan mediante variables de entorno y no deben incorporarse al código fuente.

Las migraciones de producción deben aplicarse de manera controlada, previa comprobación de los datos existentes y realización de una copia de seguridad.

## Limitaciones

- Ausencia de autenticación y autorización.
- Uso exclusivo de datos sintéticos en la demostración pública.
- Validación educativa exploratoria.
- Ausencia de evidencia experimental sobre mejora del rendimiento académico.
- Agrupamiento descriptivo de perfiles, sin finalidad diagnóstica.
- Propuestas de intervención sujetas al criterio profesional del docente.
- Instalación nativa documentada, sin distribución mediante Docker Compose.

## Licencia

El código propio del proyecto se distribuye bajo la licencia MIT. Véase el archivo `LICENSE`.

Las dependencias externas conservan sus respectivas licencias.

## Autoría

Aída Márquez.

Trabajo Fin de Grado de Ingeniería Informática.

## Validación técnica

El proyecto dispone de 68 pruebas automatizadas:

| Batería | Pruebas superadas |
|---|---:|
| Algoritmos de seguimiento | 20/20 |
| Análisis por periodos | 19/19 |
| Validaciones de integridad | 21/21 |
| Conexión con PostgreSQL | 1/1 |
| Agrupación K-means y construcción de perfiles | 7/7 |
| **Total** | **68/68** |

### Ejecución de las pruebas del servidor

Desde el directorio `server`, con PostgreSQL disponible y la configuración del entorno establecida:

`npm test`

### Ejecución de las pruebas del cliente

Desde el directorio `client`:

`node --test tests/atascos.test.mjs`

### Integración continua

El flujo `.github/workflows/ci.yml` automatiza la instalación de dependencias, la preparación de una instancia temporal de PostgreSQL, la aplicación de migraciones, las pruebas del servidor y del cliente, la comprobación estática y la compilación.

El flujo de integración continua es independiente del proceso de despliegue.

### Validaciones complementarias

- Integración REST local: 20/20 comprobaciones.
- Validación REST en producción: 17/17 comprobaciones.
- Consistencia entre seguimiento grupal y propuestas individuales: 105/105 comprobaciones.
- Rendimiento: 360 peticiones satisfactorias en dos escenarios experimentales.
- Compatibilidad con Chrome, Edge y Firefox: 21/21 comprobaciones.
- Reproducibilidad: 17/17 comprobaciones.
- Validación del informe PDF: 8/8 comprobaciones.

Los resultados corresponden a escenarios experimentales con datos sintéticos. No constituyen una certificación de seguridad ni de rendimiento bajo carga concurrente.