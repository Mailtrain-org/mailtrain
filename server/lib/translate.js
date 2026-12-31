'use strict';

const config = require('./config');
const i18n = require("i18next");
const fs = require('fs');
const path = require('path');
const {convertToFake, getLang, getCanonicalLanguageCode, getI18nLanguageCode, getI18nLanguageCodes} = require('../../shared/langs');

const resourcesCommon = {};

function loadLanguage(longCode) {
    resourcesCommon[longCode] = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'locales', longCode, 'common.json')));
}

loadLanguage('en-US');
loadLanguage('es-ES');
loadLanguage('ca-ES');
loadLanguage('ca-valencia');
loadLanguage('pt-BR');
loadLanguage('de-DE');
loadLanguage('fr-FR');
resourcesCommon['fk-FK'] = convertToFake(resourcesCommon['en-US']);

const resources = {};
for (const lng of config.enabledLanguages) {
    const langDesc = getLang(lng);
    for (const code of getI18nLanguageCodes(langDesc.longCode)) {
        resources[code] = {
            common: resourcesCommon[langDesc.longCode]
        };
    }
}

i18n
    .init({
        resources,
        wait: true, // globally set to wait for loaded translations in translate hoc

        fallbackLng: getI18nLanguageCode(config.defaultLanguage),
        defaultNS: 'common',

        whitelist: Object.keys(resources),
        load: 'currentOnly',

        debug: false
    })



function tLog(key, args) {
    if (!args) {
        args = {};
    }

    return JSON.stringify([key, args]);
}

function tUI(key, locale, args) {
    if (!args) {
        args = {};
    }

    return i18n.t(key, { ...args, lng: getI18nLanguageCode(getLangCodeFromExpressLocale(locale)) });
}

function tMark(key) {
    return key;
}

function getLangCodeFromExpressLocale(locale) {
    const longCode = getCanonicalLanguageCode(locale ? String(locale).replace(/_/g, '-') : config.defaultLanguage);
    if (Object.prototype.hasOwnProperty.call(resources, getI18nLanguageCode(longCode))) {
        return longCode;
    } else {
        return config.defaultLanguage
    }
}

module.exports.tLog = tLog;
module.exports.tUI = tUI;
module.exports.tMark = tMark;
module.exports.getLangCodeFromExpressLocale = getLangCodeFromExpressLocale;
