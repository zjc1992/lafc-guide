// Language Selector & Google Translate Integration
const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', native: '简体中文' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', native: '繁體中文' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'it', name: 'Italian', native: 'Italiano' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'th', name: 'Thai', native: 'ไทย' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands' },
  { code: 'pl', name: 'Polish', native: 'Polski' },
  { code: 'sv', name: 'Swedish', native: 'Svenska' },
  { code: 'da', name: 'Danish', native: 'Dansk' },
];

let currentLang = localStorage.getItem('lafc_lang') || 'en';

function buildLangSelector() {
  const wrap = document.getElementById('langWrap');
  if (!wrap) return;
  
  const current = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];
  
  wrap.innerHTML = `
    <button class="lang-btn" onclick="toggleLang()">
      🌐 <span id="langCurrent">${current.native}</span>
      <span class="arrow" id="langArrow">▼</span>
    </button>
    <div class="lang-dropdown" id="langDropdown">
      ${LANGUAGES.map(l => `
        <a href="#" class="${l.code === currentLang ? 'active' : ''}" 
           onclick="switchLang('${l.code}');return false;">
          ${l.native} <span style="font-size:11px;color:var(--text-light)">${l.name}</span>
        </a>
      `).join('')}
    </div>
  `;
}

function toggleLang() {
  document.getElementById('langDropdown').classList.toggle('open');
  document.getElementById('langArrow').textContent = 
    document.getElementById('langDropdown').classList.contains('open') ? '▲' : '▼';
}

function switchLang(code) {
  currentLang = code;
  localStorage.setItem('lafc_lang', code);
  
  // Update UI
  const current = LANGUAGES.find(l => l.code === code);
  document.getElementById('langCurrent').textContent = current.native;
  document.querySelectorAll('#langDropdown a').forEach(a => {
    a.classList.toggle('active', a.textContent.includes(current.native));
  });
  document.getElementById('langDropdown').classList.remove('open');
  document.getElementById('langArrow').textContent = '▼';

  // Use Google Translate if not English
  if (code === 'en') {
    resetTranslation();
  } else {
    translatePage(code);
  }
}

function translatePage(code) {
  // Map our codes to Google Translate codes
  const gtMap = {
    'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW', 'ja': 'ja', 'ko': 'ko',
    'es': 'es', 'fr': 'fr', 'de': 'de', 'pt': 'pt', 'it': 'it',
    'ru': 'ru', 'ar': 'ar', 'tr': 'tr', 'vi': 'vi', 'th': 'th',
    'id': 'id', 'nl': 'nl', 'pl': 'pl', 'sv': 'sv', 'da': 'da',
  };
  
  const target = gtMap[code] || code;
  
  if (window.google && window.google.translate) {
    // Already loaded - just switch
    const iframe = document.querySelector('.goog-te-menu-frame');
    if (iframe) {
      // Select language from dropdown
      const select = document.querySelector('.goog-te-combo');
      if (select) {
        select.value = target;
        select.dispatchEvent(new Event('change'));
        return;
      }
    }
  }
  
  // Load Google Translate
  const script = document.createElement('script');
  script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateInit';
  script.onload = () => {
    window.googleTranslateInit = function() {
      new google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: Object.values(gtMap).join(','),
        layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
        autoDisplay: false,
      }, 'google_translate_element');
      
      // Select the target language
      setTimeout(() => {
        const select = document.querySelector('.goog-te-combo');
        if (select) {
          select.value = target;
          select.dispatchEvent(new Event('change'));
        }
      }, 500);
    };
    // Re-trigger init
    if (window.googleTranslateInit) googleTranslateInit();
  };
  document.body.appendChild(script);
}

function resetTranslation() {
  // Remove Google Translate cookie
  document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  location.reload();
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  const wrap = document.getElementById('langWrap');
  if (wrap && !wrap.contains(e.target)) {
    const dd = document.getElementById('langDropdown');
    if (dd) {
      dd.classList.remove('open');
      const arrow = document.getElementById('langArrow');
      if (arrow) arrow.textContent = '▼';
    }
  }
});

// Init on load
document.addEventListener('DOMContentLoaded', buildLangSelector);
