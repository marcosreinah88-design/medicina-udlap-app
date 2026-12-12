// Reglas compartidas por extraer.js y el motor (i18n.src.js las copia tal cual entre /*comun*/ … /*fin-comun*/).
/*comun*/
function util(s){if(s==null)return '';s=String(s).replace(/\s+/g,' ').trim();
  if(s.length<2||s.length>600)return '';if(!/[A-Za-zÁÉÍÓÚÑáéíóúñü]{2}/.test(s))return '';
  if(/^(https?:|www\.|data:|#|\.|\/)/.test(s))return '';
  if(/^[a-z0-9_$.\-\/:#=]+$/.test(s)&&!/[áéíóúñ]/.test(s))return ''; // identificadores, llaves, css
  if(/Ã|Â|=\"|\$\{|^["'`;:,)\]}]|;--|<\/?[a-z]+[ >]/i.test(s))return ''; // restos de html, mojibake
  if(/^[a-z]+[A-Z][\w]*$/.test(s)||/^[A-Z]{2,7}$/.test(s)&&/^(OBJECT|NFD|NFC|GET|POST|PUT|JSON|HTML|UTF|SHA|AES|GCM|HKDF|PBKDF)/.test(s))return '';
  if(/^\[|\]$|\)\?\||^es-[A-Z]{2}$|"JetBrains|^px /.test(s))return '';
  if(/^[\w-]+\([^)]*\)$/.test(s)||/=>|function\s*\(|\bvar\b|===|&&|\|\|/.test(s))return ''; // código
  return s}
function plantilla(s){let i=0;return s.replace(/\d+(?:[.,]\d+)*/g,()=>'{'+(i++)+'}')}
/*fin-comun*/
module.exports={util,plantilla};
