const parser = () => new DOMParser();
const serializer = () => new XMLSerializer();

const stripFetchNoise = (fetchElement: Element) => {
  fetchElement.removeAttribute('page');
  fetchElement.removeAttribute('count');
  fetchElement.removeAttribute('paging-cookie');
  fetchElement.removeAttribute('top');
  fetchElement.removeAttribute('returntotalrecordcount');
};

const setAggregateFetch = (fetchElement: Element) => {
  stripFetchNoise(fetchElement);
  fetchElement.setAttribute('aggregate', 'true');
};

const setPageableFetch = (fetchElement: Element) => {
  stripFetchNoise(fetchElement);
  fetchElement.removeAttribute('aggregate');
};

const stripOrders = (root: Element) => {
  root.querySelectorAll('order').forEach(node => node.remove());
};

const findEntityElement = (root: Document): Element => {
  const entity = root.querySelector('fetch > entity');
  if (!entity) {
    throw new Error('FetchXML must contain a top-level entity element.');
  }

  return entity;
};

const clearAttributes = (entity: Element) => {
  entity.querySelectorAll(':scope > attribute').forEach(node => node.remove());
  entity.querySelectorAll('link-entity attribute').forEach(node => node.remove());
};

const prependPrimaryAttribute = (xml: Document, entity: Element, primaryIdAttribute: string) => {
  const attribute = xml.createElement('attribute');
  attribute.setAttribute('name', primaryIdAttribute);
  entity.prepend(attribute);
};

const appendPrimaryOrder = (xml: Document, entity: Element, primaryIdAttribute: string) => {
  const order = xml.createElement('order');
  order.setAttribute('attribute', primaryIdAttribute);
  entity.append(order);
};

const applyPageAttributes = (
  fetchElement: Element,
  page: number,
  count: number,
  pagingCookie?: string
) => {
  fetchElement.setAttribute('page', String(page));
  fetchElement.setAttribute('count', String(count));

  if (pagingCookie) {
    fetchElement.setAttribute('paging-cookie', pagingCookie);
  } else {
    fetchElement.removeAttribute('paging-cookie');
  }
};

export const isDistinctFetchXml = (fetchXml: string): boolean => {
  const xml = parser().parseFromString(fetchXml, 'text/xml');
  const fetchElement = xml.querySelector('fetch');
  return fetchElement?.getAttribute('distinct')?.toLowerCase() === 'true';
};

export const toAggregateCountFetchXml = (
  fetchXml: string,
  primaryIdAttribute: string,
  distinct: boolean = false
): string => {
  const xml = parser().parseFromString(fetchXml, 'text/xml');
  const fetchElement = xml.querySelector('fetch');

  if (!fetchElement) {
    throw new Error('FetchXML must contain a fetch root.');
  }

  setAggregateFetch(fetchElement);
  stripOrders(fetchElement);

  const entity = findEntityElement(xml);
  clearAttributes(entity);

  const countAttribute = xml.createElement('attribute');
  countAttribute.setAttribute('name', primaryIdAttribute);
  countAttribute.setAttribute('alias', 'levelup_exactcount');
  countAttribute.setAttribute('aggregate', distinct ? 'countcolumn' : 'count');

  if (distinct) {
    countAttribute.setAttribute('distinct', 'true');
  }

  entity.prepend(countAttribute);
  return serializer().serializeToString(xml);
};

export const toPageableCountFetchXml = (fetchXml: string, primaryIdAttribute: string): string => {
  const xml = parser().parseFromString(fetchXml, 'text/xml');
  const fetchElement = xml.querySelector('fetch');

  if (!fetchElement) {
    throw new Error('FetchXML must contain a fetch root.');
  }

  setPageableFetch(fetchElement);
  stripOrders(fetchElement);

  const entity = findEntityElement(xml);
  clearAttributes(entity);
  prependPrimaryAttribute(xml, entity, primaryIdAttribute);
  appendPrimaryOrder(xml, entity, primaryIdAttribute);

  return serializer().serializeToString(xml);
};

export const buildAllRecordsCountFetchXml = (
  entityName: string,
  primaryIdAttribute: string
): string => {
  const xml = parser().parseFromString(
    `<fetch><entity name="${entityName}"></entity></fetch>`,
    'text/xml'
  );
  const fetchElement = xml.querySelector('fetch');

  if (!fetchElement) {
    throw new Error('FetchXML must contain a fetch root.');
  }

  setPageableFetch(fetchElement);
  const entity = findEntityElement(xml);
  prependPrimaryAttribute(xml, entity, primaryIdAttribute);
  appendPrimaryOrder(xml, entity, primaryIdAttribute);

  return serializer().serializeToString(xml);
};

export const buildAllRecordsAggregateCountFetchXml = (
  entityName: string,
  primaryIdAttribute: string
): string =>
  toAggregateCountFetchXml(
    `<fetch><entity name="${entityName}"></entity></fetch>`,
    primaryIdAttribute
  );

export const applyFetchXmlPaging = (
  fetchXml: string,
  page: number,
  count: number,
  pagingCookie?: string
): string => {
  const xml = parser().parseFromString(fetchXml, 'text/xml');
  const fetchElement = xml.querySelector('fetch');

  if (!fetchElement) {
    throw new Error('FetchXML must contain a fetch root.');
  }

  applyPageAttributes(fetchElement, page, count, pagingCookie);
  return serializer().serializeToString(xml);
};

export const getAggregateCountFromFetchXmlResult = (
  result: Record<string, unknown> | undefined
): number => {
  const rawValue = result?.levelup_exactcount;

  if (typeof rawValue === 'number') {
    return rawValue;
  }

  if (typeof rawValue === 'string') {
    const parsed = Number.parseInt(rawValue, 10);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  throw new Error('Aggregate count result did not include levelup_exactcount.');
};
