'use strict';

function convertToFake(dict) {
    function convertValueToFakeLang(str) {
        let from = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+\\|`~[{]};:'\",<.>/?";
        let to = "ɐqɔpǝɟƃɥıɾʞʅɯuodbɹsʇnʌʍxʎz∀ԐↃᗡƎℲ⅁HIſӼ⅂WNOԀÒᴚS⊥∩ɅＭX⅄Z0123456789¡@#$%ᵥ⅋⁎()-_=+\\|,~[{]};:,„´<.>/¿";

        return str.replace(/(\{\{[^\}]+\}\}|%s)/g, '\x00\x04$1\x00').split('\x00').map(c => {
            if (c.charAt(0) === '\x04') {
                return c;
            }
            let r = '';
            for (let i = 0, len = c.length; i < len; i++) {
                let pos = from.indexOf(c.charAt(i));
                if (pos < 0) {
                    r += c.charAt(i);
                } else {
                    r += to.charAt(pos);
                }
            }
            return r;
        }).join('\x00').replace(/[\x00\x04]/g, '');
    }

    function _convertToFake(dict, fakeDict) {
        for (const key in dict) {
            const val = dict[key];

            if (typeof val === 'string') {
                fakeDict[key] = convertValueToFakeLang(val);
            } else {
                fakeDict[key] = _convertToFake(val, {});
            }
        }

        return fakeDict;
    }

    return _convertToFake(dict, {});
}

// The langugage labels below are intentionally not localized so that they are always native in the langugae of their speaker (regardless of the currently selected language)
const langCodes = {
    'en-US': {
        getShortLabel: t => 'EN',
        getLabel: t => 'English',
        longCode: 'en-US'
    },
    'ca-ES': {
        getShortLabel: t => 'CA',
        getLabel: t => 'Català',
        longCode: 'ca-ES'
    },
    'ca-valencia': {
        getShortLabel: t => 'CA-V',
        getLabel: t => 'Català (valencià)',
        longCode: 'ca-valencia'
    },
    'es-ES': {
        getShortLabel: t => 'ES',
        getLabel: t => 'Español',
        longCode: 'es-ES'
    },
    'pt-BR': {
        getShortLabel: t => 'BR',
        getLabel: t => 'Português',
        longCode: 'pt-BR'
    },
    'de-DE': {
        getShortLabel: t => 'DE',
        getLabel: t => 'Deutsch',
        longCode: 'de-DE'
    },
    'fr-FR': {
        getShortLabel: t => 'FR',
        getLabel: t => 'Francais',
        longCode: 'fr-FR'
    },
    'ru-RU': {
        getShortLabel: t => 'RU',
        getLabel: t => 'Russian',
        longCode: 'ru-RU'
    },
    'fk-FK': {
        getShortLabel: t => 'FK',
        getLabel: t => 'Fake',
        longCode: 'fk-FK'
    }
}

// Accept the BCP 47 variant (with or without region) and common POSIX aliases.
function isValencianLanguage(lng) {
    return typeof lng === 'string' && /^ca(?:[-_]es)?[-_@]valencia$/i.test(lng);
}

function getCanonicalLanguageCode(lng) {
    return isValencianLanguage(lng) ? 'ca-valencia' : lng;
}

// i18next 19 uppercases the second subtag of a two-part language code.
function getI18nLanguageCodes(lng) {
    return isValencianLanguage(lng) ? ['ca-VALENCIA', 'ca-ES-valencia'] : [lng];
}

function getI18nLanguageCode(lng) {
    return getI18nLanguageCodes(lng)[0];
}

function getLang(lng) {
    return langCodes[getCanonicalLanguageCode(lng)];
}

module.exports.convertToFake = convertToFake;
module.exports.getLang = getLang;
module.exports.isValencianLanguage = isValencianLanguage;
module.exports.getCanonicalLanguageCode = getCanonicalLanguageCode;
module.exports.getI18nLanguageCodes = getI18nLanguageCodes;
module.exports.getI18nLanguageCode = getI18nLanguageCode;
