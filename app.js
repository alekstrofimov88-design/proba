const categories = {
  design: { name: 'Дизайн', mark: '◇' },
  media: { name: 'Маркетинг', mark: '↗' },
  data: { name: 'Аналитика', mark: '≋' },
  code: { name: 'Разработка', mark: '⌘' },
  content: { name: 'Контент', mark: '✎' },
};

const demoTasks = [
  { id: 'poster', category: 'design', team: 'Студия «Контур»', hours: 5, title: 'Афиша для книжного фестиваля',
    description: 'Придумай оформление афиши, которую заметят подростки.',
    brief: 'Сделай вертикальную афишу с названием фестиваля «Город читает», датой 24 мая и местом «Библиотека № 1». Подготовь вариант для печати и обложку для соцсетей.',
    result: 'Два изображения и три предложения о том, почему ты выбрал эти цвета и шрифты.' },
  { id: 'media', category: 'media', team: 'Редакция «На районе»', hours: 6, title: 'Идеи для соцсетей городского медиа',
    description: 'Предложи серию публикаций, интересных школьникам твоего города.',
    brief: 'Придумай план из пяти публикаций на одну неделю. Для каждой укажи тему, формат и короткий заголовок. Одну публикацию распиши полностью.',
    result: 'Таблица с планом и текст одной публикации.' },
  { id: 'data', category: 'data', team: 'Лаборатория «Разбор»', hours: 7, title: 'Что читают старшеклассники',
    description: 'Разбери небольшую таблицу ответов и представь выводы в диаграмме.',
    brief: 'Начальные данные для упражнения: фантастика — 14 ответов, детективы — 9, комиксы — 11, научпоп — 6. Посчитай долю каждого варианта и опиши, какие два жанра стоит поставить на выставку.',
    result: 'Таблица с расчётами, диаграмма и два вывода.' },
  { id: 'code', category: 'code', team: 'Команда «Веб-мастерская»', hours: 8, title: 'Страница школьного клуба',
    description: 'Сверстай простую страницу кружка, которая удобно открывается на телефоне.',
    brief: 'Добавь название клуба, краткое описание, расписание из двух занятий и кнопку, которая прокручивает к расписанию. Можно использовать обычные HTML и CSS.',
    result: 'Ссылка на страницу или на репозиторий с её кодом.' },
  { id: 'text', category: 'content', team: 'Издательство «Черновик»', hours: 4, title: 'Карточки для книжной подборки',
    description: 'Подготовь три короткие рекомендации для подростков, которые выбирают книгу.',
    brief: 'Выбери три книги на одну тему. Для каждой напиши аннотацию до 350 знаков и заголовок. Избегай спойлеров, укажи автора и название.',
    result: 'Документ с тремя карточками и коротким описанием общей темы.' },
  { id: 'onboarding', category: 'design', team: 'Команда «Точка сборки»', hours: 7, title: 'Первый экран приложения для привычек',
    description: 'Нарисуй экран, на котором новичок добавляет свою первую привычку.',
    brief: 'Покажи два состояния экрана: до создания привычки и после. Продумай, как ввести название и выбрать дни недели. Можно сделать макет на бумаге.',
    result: 'Два макета и объяснение одного решения, которое упрощает первый запуск.' },
];

const grid = document.querySelector('#cards');
const filters = document.querySelector('#filters');
const search = document.querySelector('#search');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const storageKey = 'proba-demo-workspace-v1';
const validGrades = ['8', '9', '10', '11'];
let activeCategory = '';
let lastOpener;
let toastTimer;
let workspace = loadWorkspace();

function portfolioUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

function loadWorkspace() {
  const empty = { customTasks: [], applications: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (!saved) return empty;
    const requiredText = ['id', 'title', 'team', 'description', 'brief', 'result'];
    const customTasks = Array.isArray(saved.customTasks) ? saved.customTasks.filter(task =>
      task && Object.hasOwn(categories, task.category) && requiredText.every(key => typeof task[key] === 'string') &&
      task.id.startsWith('local-') && Number.isInteger(task.hours) && task.hours >= 4 && task.hours <= 20) : [];
    const taskIds = new Set([...demoTasks, ...customTasks].map(task => task.id));
    const applications = Array.isArray(saved.applications) ? saved.applications.filter(entry =>
      entry && taskIds.has(entry.taskId) && validGrades.includes(entry.grade)) : [];
    return { customTasks, applications };
  } catch {
    return empty;
  }
}

function saveWorkspace() {
  try { localStorage.setItem(storageKey, JSON.stringify(workspace)); } catch {}
}

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function notify(text) {
  const toast = document.querySelector('#toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}

function findTask(id) {
  return [...demoTasks, ...workspace.customTasks].find(task => task.id === id);
}

function findApplication(id) {
  return workspace.applications.find(entry => entry.taskId === id);
}

function countText(count) {
  const last = count % 10, lastTwo = count % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return `${count} заданий`;
  if (last === 1) return `${count} задание`;
  return `${count} ${last >= 2 && last <= 4 ? 'задания' : 'заданий'}`;
}

function timeText(hours) {
  if (hours === 4) return '4 часа';
  return hours + ' часов';
}

function cardMeta(task) {
  return `<div class="card-meta"><span>${timeText(task.hours)}</span><span>Онлайн</span>${findApplication(task.id) ? '<span>Есть отклик</span>' : ''}</div>`;
}

function renderCatalog() {
  const normalize = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  const query = normalize(search.value.trim());
  const visible = [...workspace.customTasks, ...demoTasks].filter(task =>
    (!activeCategory || task.category === activeCategory)
    && normalize([task.title, task.team, task.description, categories[task.category].name].join(' ')).includes(query)
  );
  filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === activeCategory)));
  document.querySelector('#catalog-status').textContent = countText(visible.length);
  document.querySelector('#applications-count').textContent = workspace.applications.length;
  grid.innerHTML = visible.map(task => `<article class="card">
    <div class="card-top theme-${task.category}"><span class="card-mark" aria-hidden="true">${categories[task.category].mark}</span><span class="card-category">${categories[task.category].name}</span></div>
    <div><h3>${escapeHtml(task.title)}</h3><p class="card-team">${escapeHtml(task.team)}</p></div>
    <p class="card-description">${escapeHtml(task.description)}</p>
    ${cardMeta(task)}
    <button class="card-link" type="button" data-action="task" data-id="${escapeHtml(task.id)}" aria-label="Открыть задание «${escapeHtml(task.title)}»">Открыть задание ↗</button>
  </article>`).join('') || '<p class="empty">Заданий по этому запросу нет. Попробуй другое направление или измени поиск.</p>';
}

function openDialog(markup) {
  if (!dialog.open) lastOpener = document.activeElement;
  dialogContent.innerHTML = markup;
  if (!dialog.open) dialog.showModal();
  dialogContent.querySelector('h2').focus();
}

function heading(title) {
  return `<h2 id="dialog-title" tabindex="-1">${escapeHtml(title)}</h2>`;
}

function showTask(id) {
  const task = findTask(id);
  if (!task) return;
  const existing = findApplication(id);
  openDialog(`${heading(task.title)}<p>${escapeHtml(task.team)} · ${categories[task.category].name}</p>${cardMeta(task)}
    <h3>Что нужно сделать</h3><p>${escapeHtml(task.brief)}</p>
    <h3>Что получится в итоге</h3><p>${escapeHtml(task.result)}</p>
    <div class="dialog-actions">
      <button class="button button-primary" type="button" data-action="${existing ? 'portfolio' : 'apply'}" data-id="${escapeHtml(id)}">${existing ? 'Моя работа' : 'Откликнуться'}</button>
    </div>`);
}

function showApplicationForm(id) {
  const task = findTask(id);
  if (!task) return;
  if (findApplication(id)) {
    showPortfolio(id);
    return;
  }
  openDialog(`${heading('Отклик на задание')}<p>${escapeHtml(task.title)}</p>
    <form data-form="apply" data-id="${escapeHtml(id)}">
      <label>В каком классе ты учишься?
        <select name="grade" required><option value="">Выбери класс</option>${validGrades.map(grade => `<option value="${grade}">${grade} класс</option>`).join('')}</select>
      </label>
      <p class="notice">Пробный отклик сохраняется в этом браузере.</p>
      <button class="button button-primary" type="submit">Сохранить отклик</button>
    </form>`);
}

function showApplications() {
  const rows = workspace.applications.map(entry => {
    const task = findTask(entry.taskId);
    if (!task) return '';
    return `<div class="application-row">
      <div><strong>${escapeHtml(task.title)}</strong><p>${portfolioUrl(entry.url) ? 'Работа добавлена в портфолио' : 'Отклик сохранён'}</p></div>
      <button class="button button-outline" type="button" data-action="portfolio" data-id="${escapeHtml(task.id)}">Моя работа</button>
    </div>`;
  }).join('');
  openDialog(`${heading('Мои отклики')}${rows ? '<div class="application-list">' + rows + '</div>' : '<p>Выбери задание в каталоге и оставь пробный отклик.</p>'}`);
}

function showPortfolio(id) {
  const task = findTask(id);
  const entry = findApplication(id);
  if (!task || !entry) return;
  const url = portfolioUrl(entry.url);
  openDialog(`${heading('Моя работа')}<p>${escapeHtml(task.title)} · ${entry.grade} класс</p>
    ${url ? `<p><a class="portfolio-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Открыть работу ↗</a></p>` : ''}
    <form data-form="portfolio" data-id="${escapeHtml(id)}">
      <label>Ссылка на готовую работу<input name="url" type="url" required maxlength="500" placeholder="https://…" value="${escapeHtml(url)}"></label>
      <p class="notice">Используй ссылку на документ, страницу или репозиторий. Она сохранится в этом браузере.</p>
      <button class="button button-primary" type="submit">Сохранить в портфолио</button>
    </form>
    <div class="dialog-actions"><button class="button button-outline" type="button" data-action="applications">← Мои отклики</button></div>`);
}

function showNewTask() {
  const options = Object.entries(categories).map(([id, category]) => `<option value="${id}">${category.name}</option>`).join('');
  openDialog(`${heading('Разместить задание')}
    <p class="notice">Пробное задание появится в каталоге на этом устройстве.</p>
    <form data-form="new">
      <label>Название команды<input name="team" required maxlength="65" placeholder="Например, студия «Контур»"></label>
      <label>Название задания<input name="title" required maxlength="80"></label>
      <label>Направление<select name="category">${options}</select></label>
      <label>Сколько часов потребуется<input name="hours" type="number" min="4" max="20" value="5" required></label>
      <label>Краткое описание<input name="description" required maxlength="140"></label>
      <label>Что нужно сделать<textarea name="brief" required maxlength="800"></textarea></label>
      <label>Какой результат ожидается<input name="result" required maxlength="220"></label>
      <button class="button button-primary" type="submit">Добавить в каталог</button>
    </form>`);
}

function createTask(form) {
  const data = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  const empty = ['title', 'team', 'description', 'brief', 'result'].find(name => !data[name]);
  if (empty) {
    form.elements[empty].setCustomValidity('Заполни это поле.');
    form.elements[empty].reportValidity();
    return;
  }
  if (!Object.hasOwn(categories, data.category)) return;
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Date.now() + '-' + workspace.customTasks.length;
  const task = { ...data, id: 'local-' + id, hours: Number(data.hours) };
  workspace.customTasks.unshift(task);
  saveWorkspace();
  activeCategory = '';
  search.value = '';
  renderCatalog();
  dialog.close();
  document.querySelector('#projects').scrollIntoView();
  notify('Задание добавлено в каталог');
}

filters.innerHTML = [['', 'Все'], ...Object.entries(categories).map(([id, category]) => [id, category.name])]
  .map(([id, name]) => `<button class="chip" type="button" data-category="${id}">${name}</button>`).join('');
filters.addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  activeCategory = button.dataset.category;
  renderCatalog();
});
search.addEventListener('input', renderCatalog);
document.querySelector('#applications').addEventListener('click', showApplications);
document.querySelector('#new-task').addEventListener('click', showNewTask);
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  switch (action) {
    case 'task': showTask(id); break;
    case 'apply': showApplicationForm(id); break;
    case 'portfolio': showPortfolio(id); break;
    case 'applications': showApplications(); break;
    case 'close': dialog.close(); break;
  }
});
dialogContent.addEventListener('input', event => {
  if (event.target.matches('input, textarea')) event.target.setCustomValidity('');
});
dialogContent.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const id = form.dataset.id;
  if (form.dataset.form === 'new') {
    createTask(form);
    return;
  }
  if (form.dataset.form === 'apply' && !findApplication(id)) {
    const grade = form.elements.grade.value;
    if (!findTask(id) || !validGrades.includes(grade)) return;
    workspace.applications.push({ taskId: id, grade, url: '' });
    saveWorkspace();
    renderCatalog();
    notify('Отклик сохранён');
    showApplications();
  } else if (form.dataset.form === 'portfolio') {
    const url = portfolioUrl(form.elements.url.value.trim());
    const entry = findApplication(id);
    if (!entry) return;
    if (!url) {
      form.elements.url.setCustomValidity('Введи ссылку, начинающуюся с https:// или http://.');
      form.elements.url.reportValidity();
      return;
    }
    entry.url = url;
    saveWorkspace();
    showApplications();
    notify('Работа сохранена');
  }
});
dialog.addEventListener('close', () => {
  if (lastOpener?.isConnected) lastOpener.focus({ preventScroll: true });
  else document.querySelector('#applications').focus({ preventScroll: true });
});
renderCatalog();
