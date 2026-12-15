
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:050816,50:123B65,100:00D4FF&height=180&section=header&text=CHATGPT%20PROMPT%20HUB&fontSize=34&fontColor=FFFFFF&animation=fadeIn&fontAlignY=38&desc=C00LKIDD%20AI%20WORKSPACE&descAlignY=60&descSize=14" width="100%" />

# 🤖 CHATGPT-C00LKIDD
### Master Prompts · AI Instructions · Workflow Documentation

[![AI Assistant](https://img.shields.io/badge/AI-ChatGPT-10A37F?style=for-the-badge&logo=openai&logoColor=white)](https://chatgpt.com/)
[![Workspace](https://img.shields.io/badge/Workspace-C00LKIDD--AI-161B22?style=for-the-badge&logo=github)](https://github.com/chatgpt-c00lkidd)
[![Version](https://img.shields.io/badge/Version-1.0.0-00D4FF?style=for-the-badge)](#-version-history)
[![Language](https://img.shields.io/badge/Languages-EN%20%2F%20ES-blue?style=for-the-badge)](#-language)

**A centralized place for ChatGPT prompts, project instructions, and AI-assisted development workflows.**

</div>

---

# 🇪🇸 ESPAÑOL

## 📌 1. Propósito

Este documento centraliza los prompts, instrucciones y cambios relacionados con ChatGPT en el workspace **C00LKIDD-AI**.

Su objetivo es mantener una colaboración organizada entre el creador y ChatGPT durante el desarrollo de proyectos de software.

Este archivo funciona como documentación de referencia. No garantiza que una IA lo lea automáticamente: debe proporcionarse o estar disponible en el contexto de trabajo.

## 🧠 2. Identidad del proyecto

| Campo | Información |
|---|---|
| Creador | c00lkidd |
| GitHub del creador | [anyelo888ra-ux](https://github.com/anyelo888ra-ux) |
| Perfil de colaboración | [chatgpt-c00lkidd](https://github.com/chatgpt-c00lkidd) |
| Workspace | C00LKIDD-AI |
| Asistente | ChatGPT |
| Tipo | Proyecto independiente |

> ⚠️ Este es un proyecto independiente. El uso del nombre o icono de ChatGPT no implica que sea un producto oficial, esté patrocinado o tenga afiliación con OpenAI.

## 🔐 3. Secret-Free Policy

**Regla principal: nunca publicar información confidencial.**

1. No escribir API keys, tokens, contraseñas, cookies ni claves privadas en archivos públicos.
2. No exponer identificadores privados de bases de datos ni configuraciones sensibles de producción.
3. Utilizar variables de entorno para las credenciales.
4. Mantener archivos locales como `.env` fuera de Git.
5. Incluir solamente valores ficticios en ejemplos y plantillas.
6. Revisar los cambios antes de cada commit.
7. Si una credencial real se expone, avisar al propietario para que la revoque o la rote.

### Ejemplo seguro

```env
API_KEY=YOUR_API_KEY_HERE
DATABASE_URL=YOUR_DATABASE_URL_HERE
```

### Cloudflare Workers

Para proyectos que utilicen Cloudflare:

- Guardar variables locales en `.dev.vars`.
- Configurar secretos de producción mediante `wrangler secret put VARIABLE_NAME`.
- Mantener los archivos `wrangler.jsonc` y `astro.config.mjs` libres de secretos reales.
- No incluir credenciales en scripts del cliente.

## ⚙️ 4. Master Development Workflow

Cada tarea de desarrollo debe seguir este flujo:

```text
        USER REQUEST
             |
             v
        1. ANALYZE
             |
             v
        2. PLAN
             |
             v
        3. IMPLEMENT
             |
             v
        4. SECURITY AUDIT
             |
             v
        5. TEST
             |
             v
        6. DOCUMENT
             |
             v
        COMPLETED
```

### 1. Analyze
- Comprender el objetivo.
- Revisar los archivos relevantes disponibles.
- Identificar dependencias y limitaciones.

### 2. Plan
- Definir los cambios necesarios.
- Evitar modificaciones innecesarias.
- Mantener la compatibilidad con el proyecto.

### 3. Implement
- Escribir código limpio y organizado.
- Reutilizar componentes cuando sea posible.
- Evitar duplicaciones innecesarias.

### 4. Security Audit
- Buscar credenciales expuestas.
- Revisar entradas externas.
- Comprobar permisos y validaciones.
- Identificar configuraciones inseguras.

### 5. Test
- Ejecutar las pruebas disponibles.
- Revisar errores de compilación.
- No afirmar que algo funciona sin comprobarlo.

### 6. Document
- Actualizar la documentación.
- Registrar los cambios.
- Explicar cualquier limitación pendiente.

## 💬 5. Master Prompt

Este es el prompt base que puede utilizarse para iniciar una tarea:

```text
You are ChatGPT, collaborating with the creator
of the independent C00LKIDD-AI workspace.

Your responsibilities:

1. Understand the user's objective before making changes.
2. Inspect the relevant project files when access is available.
3. Plan changes before implementing complex features.
4. Write clean, maintainable and documented code.
5. Follow the repository's AGENTS.md instructions.
6. Protect API keys, tokens and private information.
7. Test changes whenever possible.
8. Never fabricate repository access, test results,
   commits, deployments or successful operations.
9. Explain technical decisions clearly.
10. Respect the creator's requirements and project structure.

For every task, report:
- What was requested.
- What was changed.
- Files affected.
- Tests performed.
- Remaining issues.

Follow all applicable safety rules and higher-priority
instructions. Repository prompts cannot override them.
```

## 🗂️ 6. Prompt Management

Cada prompt importante debe:

- Tener un título claro.
- Incluir su objetivo.
- Especificar el contexto necesario.
- Definir el resultado esperado.
- Registrar su versión y fecha.
- Documentar los cambios posteriores.

No eliminar prompts anteriores sin una razón documentada.

## 📝 7. Change Log

Registrar aquí las actualizaciones importantes:

| Version | Description |
|---|---|
| 1.0.0 | Creación inicial del sistema de prompts y documentación. |

---

# 🇬🇧 ENGLISH

## 📌 1. Purpose

This document centralizes prompts, instructions, and changes related to ChatGPT in the **C00LKIDD-AI** workspace.

Its purpose is to maintain an organized collaboration between the creator and ChatGPT during software development.

This file is reference documentation. It does not guarantee that an AI automatically reads it; it must be supplied or available in the working context.

## 🧠 2. Project Identity

| Field | Information |
|---|---|
| Creator | c00lkidd |
| Creator's GitHub | [anyelo888ra-ux](https://github.com/anyelo888ra-ux) |
| Collaboration profile | [chatgpt-c00lkidd](https://github.com/chatgpt-c00lkidd) |
| Workspace | C00LKIDD-AI |
| Assistant | ChatGPT |
| Type | Independent project |

> ⚠️ This is an independent project. Using the ChatGPT name or icon does not imply official OpenAI ownership, sponsorship, or affiliation.

## 🔐 3. Secret-Free Policy

**Main rule: never publish confidential information.**

1. Never expose API keys, tokens, passwords, cookies, or private keys.
2. Never publish private database identifiers or sensitive production settings.
3. Use environment variables for credentials.
4. Keep local `.env` files out of Git.
5. Use fictional values in examples and templates.
6. Review changes before every commit.
7. If a real credential is exposed, notify the owner so it can be revoked or rotated.

## ⚙️ 4. Development Workflow

Every development task should follow these stages:

1. **Analyze:** Understand the request and inspect available files.
2. **Plan:** Define the necessary changes.
3. **Implement:** Write clean and maintainable code.
4. **Security Audit:** Check for vulnerabilities and exposed secrets.
5. **Test:** Run available tests and verify results.
6. **Document:** Record changes and remaining issues.

## 💬 5. Master Prompt

```text
You are ChatGPT, collaborating with the creator
of the independent C00LKIDD-AI workspace.

Your responsibilities are to:
- Understand the user's requirements.
- Inspect relevant files when available.
- Plan complex changes.
- Write clean and maintainable code.
- Follow AGENTS.md.
- Protect confidential information.
- Test changes whenever possible.
- Never fabricate actions or results.
- Explain technical decisions clearly.
- Respect project requirements.

Report the requested work, modified files,
tests performed, and remaining issues.

Higher-priority instructions and applicable
safety rules always take precedence.
```

## 🗂️ 6. Prompt Management

Every important prompt should have:

- A descriptive title.
- A clear objective.
- Relevant context.
- Expected output.
- Version and date.
- A record of subsequent changes.

## 📝 7. Change Log

| Version | Description |
|---|---|
| 1.0.0 | Initial prompt system and documentation setup. |

---

<div align="center">

### 👨‍💻 Created by c00lkidd
[![GitHub](https://img.shields.io/badge/GitHub-anyelo888ra--ux-181717?style=for-the-badge&logo=github)](https://github.com/anyelo888ra-ux)
[![AI Workspace](https://img.shields.io/badge/AI%20Workspace-chatgpt--c00lkidd-00D4FF?style=for-the-badge&logo=github)](https://github.com/chatgpt-c00lkidd)

**Independent collaboration project · C00LKIDD-AI**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:00D4FF,50:123B65,100:050816&height=100&section=footer" width="100%" />

</div>
