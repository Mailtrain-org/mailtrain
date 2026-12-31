'use strict';

const expressLocale = require('express-locale');
const {isValencianLanguage} = require('../../shared/langs');

// express-locale 1.x only recognizes aa_BB and rejects a default longer than
// five characters. Use a user-assigned/private-use region code internally
// during negotiation, then immediately restore the actual BCP 47 variant.
// It is never exposed in configuration, resource paths, or req.locale.
const proxyLocale = 'ca_XV';

function createMailtrainLocale(defaultLanguage, enabledLanguages) {
    const variantEnabled = enabledLanguages.includes('ca-valencia');
    const generalEnabled = enabledLanguages.includes('ca-ES');

    function prepareLocale(value) {
        if (typeof value !== 'string') {
            return undefined;
        }
        if (isValencianLanguage(value)) {
            return variantEnabled ? proxyLocale : (generalEnabled ? 'ca-ES' : undefined);
        }
        // Do not allow the internal proxy to be supplied directly.
        if (/^ca[-_]xv$/i.test(value)) {
            return undefined;
        }
        return value;
    }

    function prepareLookup(value) {
        return Array.isArray(value) ? value.map(prepareLocale).filter(Boolean) : prepareLocale(value);
    }

    const middleware = expressLocale({
        priority: ['query', 'cookie', 'accept-language', 'default'],
        default: prepareLocale(defaultLanguage) || 'en-US',
        lookups: {
            query: req => prepareLookup(req.query && req.query.locale),
            cookie: req => prepareLookup(req.cookies && req.cookies.i18nextLng),
            'accept-language': req => prepareLookup(
                typeof req.acceptsLanguages === 'function' ? req.acceptsLanguages() : req.acceptedLanguages
            )
        }
    });

    return (req, res, next) => middleware(req, res, () => {
        if (req.locale && String(req.locale) === proxyLocale) {
            req.locale = {
                ...req.locale,
                language: 'ca',
                region: 'ES',
                variant: 'valencia',
                toString: () => 'ca-valencia'
            };
        }
        next();
    });
}

module.exports = createMailtrainLocale;
