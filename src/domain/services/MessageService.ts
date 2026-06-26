// ─────────────────────────────────────────────
// Domain Service: Message Formatting
// ─────────────────────────────────────────────

import type { MessageTemplate } from '@shared/types';

/**
 * Plantilla por defecto para el MVP.
 */
export function getDefaultTemplate(): MessageTemplate {
  return {
    id: 'default_v1',
    name: 'Plantilla Base',
    body: 'Hola {{username}}, somos {{agency}}. Nos gustaría hablar contigo sobre una oportunidad de colaboración en TikTok LIVE. ¿Podemos conversar?',
    variables: ['username', 'agency'],
  };
}

/**
 * Reemplaza los placeholders {{variable}} con los valores proporcionados.
 */
export function formatMessage(
  template: MessageTemplate,
  values: Record<string, string>,
): string {
  let result = template.body;

  for (const [key, value] of Object.entries(values)) {
    const placeholder = `{{${key}}}`;
    result = result.replaceAll(placeholder, value);
  }

  return result;
}

/**
 * Extrae las variables únicas de una plantilla.
 */
export function extractVariables(templateBody: string): string[] {
  const regex = /\{\{(\w+)\}\}/g;
  const variables = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = regex.exec(templateBody)) !== null) {
    variables.add(match[1]);
  }

  return [...variables];
}

/**
 * Valida que una plantilla tenga al menos un placeholder y no esté vacía.
 */
export function isTemplateValid(template: MessageTemplate): boolean {
  if (!template.body || template.body.trim().length === 0) return false;
  if (template.body.trim().length < 10) return false;
  return template.variables.length > 0;
}
