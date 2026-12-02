import {HU} from './hu.js';
export const LANGUAGES=['nl','en','hu'];
export const languageName={nl:'Nederlands',en:'English',hu:'Magyar'};
export const localeFor=lang=>({nl:'nl-NL',en:'en-GB',hu:'hu-HU'})[lang]||'en-GB';
export function translate(lang,nl,en){return lang==='nl'?nl:lang==='hu'?(HU[en]??en):en;}
const ERROR_NL={
 'AI response incomplete. Try a smaller source or a shorter program.':'Het AI-antwoord is onvolledig. Probeer minder lesstof of een korter programma.',
 'AI request failed. Please retry.':'Het AI-verzoek is mislukt. Probeer opnieuw.',
 'AI refused this request. Try different study material.':'De AI kon dit verzoek niet uitvoeren. Probeer andere lesstof.',
 'AI response is empty. Please retry.':'De AI gaf een leeg antwoord. Probeer opnieuw.',
 'AI returned invalid JSON. Please retry.':'Het AI-antwoord heeft een ongeldig formaat. Probeer opnieuw.',
};
export function translateMessage(lang,message){return lang==='hu'?(HU[message]??message):lang==='nl'?(ERROR_NL[message]??message):message;}
