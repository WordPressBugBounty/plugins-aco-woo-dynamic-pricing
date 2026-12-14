/**
 * True when a hash-route id (#/rule/:id, #/list/:id) is a stored record id: a
 * positive integer in plain ASCII digits. The router decodes the hash, so an
 * unchecked id can carry "?", "&", "/" or ".." into a REST request URL.
 */
const isRecordId = (id) => typeof id === 'string' && /^[1-9]\d*$/.test(id);

export default isRecordId;
