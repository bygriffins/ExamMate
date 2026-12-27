import type { MultipleChoiceItem } from '../model';

const QTI_IDENTIFIER = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Narrow QTI 3 export for single-response multiple-choice items.
 *
 * This serializer intentionally supports one interaction type only. Validate
 * generated packages with the QTI 3 engine before using them for production
 * import/export. Never send this server-side object (which contains the key)
 * to a learner browser.
 */
export function serializeQtiChoiceItem(item: MultipleChoiceItem): string {
  if (!QTI_IDENTIFIER.test(item.id)) throw new Error('QTI item identifier is invalid.');
  if (!item.prompt.trim()) throw new Error('QTI item prompt cannot be empty.');
  if (item.options.length < 2 || item.options.length > 10) throw new Error('QTI item must have between 2 and 10 options.');
  const optionIds = new Set<string>();
  for (const option of item.options) {
    if (!QTI_IDENTIFIER.test(option.id) || optionIds.has(option.id) || !option.text.trim()) {
      throw new Error('QTI option identifiers must be valid and unique.');
    }
    optionIds.add(option.id);
  }
  if (!optionIds.has(item.correctOptionId)) throw new Error('QTI correct response must match an option.');

  const choices = item.options.map((option) =>
    `<simpleChoice identifier="${escapeXml(option.id)}">${escapeXml(option.text)}</simpleChoice>`,
  ).join('');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<assessmentItem xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" ',
    `identifier="${escapeXml(item.id)}" title="${escapeXml(item.id)}" adaptive="false" timeDependent="false">`,
    '<responseDeclaration identifier="RESPONSE" cardinality="single" baseType="identifier">',
    `<correctResponse><value>${escapeXml(item.correctOptionId)}</value></correctResponse>`,
    '</responseDeclaration>',
    '<outcomeDeclaration identifier="SCORE" cardinality="single" baseType="float"/>',
    '<itemBody><choiceInteraction responseIdentifier="RESPONSE" shuffle="false" maxChoices="1">',
    `<prompt>${escapeXml(item.prompt)}</prompt>`,
    choices,
    '</choiceInteraction></itemBody>',
    '<responseProcessing template="https://www.imsglobal.org/question/qti_v3p0/rptemplates/match_correct"/>',
    '</assessmentItem>',
  ].join('');
}
