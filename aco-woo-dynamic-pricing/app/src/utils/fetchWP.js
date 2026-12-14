
const methods = [
  'get',
  'post',
  'put',
  'delete',
];

/**
 * Endpoints are plugin route paths only: word-character segments joined by "/"
 * (for example "rules", "rules/12", "taxsearch/"). Anything else ("?", "&", "#",
 * "%", "..", "\") could redirect the nonce-authenticated request to another REST
 * route, so it is refused before any request is sent. Query values go in the
 * separate `query` object, which is encoded here.
 */
const ENDPOINT_PATTERN = /^\w+(?:\/\w+)*\/?$/;

export default class fetchWP {
  constructor( options = {} ) {
    this.options = options;

    if ( !options.restURL )
    throw new Error('restURL option is required');

    if ( !options.restNonce )
    throw new Error('restNonce option is required');

    methods.forEach(method => {
      this[method] = this._setup(method);
    });
  }

  _setup( method ) {
    return (endpoint = '', data = false, query = null) => {
      if ( typeof endpoint !== 'string' || !ENDPOINT_PATTERN.test(endpoint) ) {
        return Promise.reject({
          code: 'awdp_invalid_endpoint',
          message: wp.i18n.__('Invalid request.', 'aco-woo-dynamic-pricing'),
        });
      }

      let url = this.options.restURL + endpoint;
      if ( query ) {
        const queryString = new URLSearchParams(query).toString();
        if ( queryString ) {
          // Plain permalinks: the REST root already carries "?rest_route=".
          url += ( url.indexOf('?') === -1 ? '?' : '&' ) + queryString;
        }
      }

      let fetchObject = {
        credentials: 'same-origin',
        method: method,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-WP-Nonce': this.options.restNonce,
        }
      };

      if ( data ) {
        fetchObject.body = JSON.stringify(data);
      }

      return fetch(url, fetchObject)
      .then(response => {
        return response.json().then(json => {
          return response.ok ? json : Promise.reject(json);
        });
      });
    }
  }
}
