// =============================================
//  RESUME FORGE — APPLICATION LOGIC
// =============================================

// ---- State ----
let state = {
  sections: [],
  styles: {
    accentColor: '#1A1814',
    font: 'sans',
  }
};

let sectionCounter = 0;

// ---- Section Type Definitions ----
const SECTION_TYPES = [
  {
    type: 'header',
    label: 'Contact Info',
    icon: '👤',
    desc: 'Name, title, email, phone, links',
    singleton: true,
    defaultData: {
      name: '', title: '', email: '', phone: '',
      location: '', linkedin: '', github: '', website: ''
    }
  },
  {
    type: 'summary',
    label: 'Summary',
    icon: '📝',
    desc: 'Professional summary or objective',
    singleton: true,
    defaultData: { text: '' }
  },
  {
    type: 'experience',
    label: 'Experience',
    icon: '💼',
    desc: 'Work history & roles',
    defaultData: { entries: [] }
  },
  {
    type: 'education',
    label: 'Education',
    icon: '🎓',
    desc: 'Degrees, courses, certifications',
    defaultData: { entries: [] }
  },
  {
    type: 'skills',
    label: 'Skills',
    icon: '⚡',
    desc: 'Technical & soft skills',
    defaultData: { entries: [] }
  },
  {
    type: 'projects',
    label: 'Projects',
    icon: '🚀',
    desc: 'Personal or professional projects',
    defaultData: { entries: [] }
  },
  {
    type: 'certifications',
    label: 'Certifications',
    icon: '🏆',
    desc: 'Licenses & certifications',
    defaultData: { entries: [] }
  },
  {
    type: 'awards',
    label: 'Awards',
    icon: '🌟',
    desc: 'Honors, achievements, awards',
    defaultData: { entries: [] }
  },
  {
    type: 'languages',
    label: 'Languages',
    icon: '🌐',
    desc: 'Spoken & written languages',
    defaultData: { entries: [] }
  },
  {
    type: 'volunteer',
    label: 'Volunteer',
    icon: '🤝',
    desc: 'Volunteer & community work',
    defaultData: { entries: [] }
  },
  {
    type: 'publications',
    label: 'Publications',
    icon: '📚',
    desc: 'Papers, books, articles',
    defaultData: { entries: [] }
  },
  {
    type: 'custom',
    label: 'Custom Section',
    icon: '✏️',
    desc: 'Any custom section you need',
    defaultData: { sectionTitle: 'Custom Section', entries: [], freeText: '' }
  },
];

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  buildSectionTypeGrid();
  // Pre-add default sections
  addSection('header');
  addSection('summary');
  addSection('experience');
  addSection('education');
  addSection('skills');
  renderNav();
  scrollToSection(state.sections[0]?.id);
  renderPreview();
});

// ---- Section Management ----
function addSection(type) {
  const def = SECTION_TYPES.find(t => t.type === type);
  if (!def) return;
  // Singleton check
  if (def.singleton && state.sections.some(s => s.type === type)) {
    alert(`Only one "${def.label}" section is allowed.`);
    return;
  }
  const id = 'sec_' + (++sectionCounter);
  const section = {
    id,
    type,
    label: def.label,
    icon: def.icon,
    collapsed: false,
    data: JSON.parse(JSON.stringify(def.defaultData))
  };
  // Add default entry for list types
  if (['experience','education','projects','certifications','awards','languages','volunteer','publications'].includes(type)) {
    section.data.entries = [createDefaultEntry(type)];
  }
  if (type === 'skills') {
    section.data.entries = [{ id: entryId(), category: '', items: '' }];
  }
  state.sections.push(section);
  closeAddSectionModal();
  renderAll();
  setTimeout(() => scrollToSection(id), 100);
}

function removeSection(id) {
  if (!confirm('Remove this section?')) return;
  state.sections = state.sections.filter(s => s.id !== id);
  renderAll();
}

function moveSectionUp(id) {
  const idx = state.sections.findIndex(s => s.id === id);
  if (idx <= 0) return;
  [state.sections[idx - 1], state.sections[idx]] = [state.sections[idx], state.sections[idx - 1]];
  renderAll();
}

function moveSectionDown(id) {
  const idx = state.sections.findIndex(s => s.id === id);
  if (idx >= state.sections.length - 1) return;
  [state.sections[idx], state.sections[idx + 1]] = [state.sections[idx + 1], state.sections[idx]];
  renderAll();
}

function toggleSectionCollapse(id) {
  const sec = state.sections.find(s => s.id === id);
  if (sec) sec.collapsed = !sec.collapsed;
  renderForms();
}

function entryId() { return 'e_' + Math.random().toString(36).slice(2, 7); }

function createDefaultEntry(type) {
  switch (type) {
    case 'experience': return { id: entryId(), title: '', company: '', location: '', start: '', end: '', current: false, description: '', bullets: '' };
    case 'education': return { id: entryId(), degree: '', institution: '', location: '', start: '', end: '', gpa: '', details: '' };
    case 'projects': return { id: entryId(), name: '', role: '', url: '', start: '', end: '', description: '', bullets: '' };
    case 'certifications': return { id: entryId(), name: '', issuer: '', date: '', credentialId: '', url: '' };
    case 'awards': return { id: entryId(), title: '', issuer: '', date: '', description: '' };
    case 'languages': return { id: entryId(), language: '', proficiency: 'Professional' };
    case 'volunteer': return { id: entryId(), role: '', organization: '', start: '', end: '', description: '' };
    case 'publications': return { id: entryId(), title: '', publisher: '', date: '', url: '', description: '' };
    default: return { id: entryId(), title: '', description: '' };
  }
}

// ---- Render All ----
function renderAll() {
  renderNav();
  renderForms();
  renderPreview();
}

// ---- Nav ----
function renderNav() {
  const list = document.getElementById('sectionNavList');
  list.innerHTML = '';
  state.sections.forEach((sec, idx) => {
    const item = document.createElement('div');
    item.className = 'nav-item';
    item.setAttribute('data-id', sec.id);
    item.innerHTML = `
      <span class="nav-item-icon">${sec.icon}</span>
      <span class="nav-item-label">${sec.label}</span>
      <span class="nav-item-actions">
        ${idx > 0 ? `<button class="nav-btn" onclick="event.stopPropagation();moveSectionUp('${sec.id}')" title="Move up">▲</button>` : ''}
        ${idx < state.sections.length - 1 ? `<button class="nav-btn" onclick="event.stopPropagation();moveSectionDown('${sec.id}')" title="Move down">▼</button>` : ''}
        <button class="nav-btn delete" onclick="event.stopPropagation();removeSection('${sec.id}')" title="Remove">✕</button>
      </span>
    `;
    item.addEventListener('click', () => scrollToSection(sec.id));
    list.appendChild(item);
  });
}

function scrollToSection(id) {
  const el = document.querySelector(`.section-form[data-id="${id}"]`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Forms ----
function renderForms() {
  const area = document.getElementById('formsArea');

  // Preserve focus & scroll
  const focused = document.activeElement;
  const focusedId = focused?.getAttribute('data-field-id');
  const scroll = area.parentElement.scrollTop;

  area.innerHTML = '';
  state.sections.forEach(sec => {
    const formEl = buildSectionForm(sec);
    area.appendChild(formEl);
  });

  // Style section
  area.appendChild(buildStyleForm());

  // Restore focus
  if (focusedId) {
    const el = area.querySelector(`[data-field-id="${focusedId}"]`);
    if (el) { el.focus(); }
  }
  area.parentElement.scrollTop = scroll;
}

function buildSectionForm(sec) {
  const div = document.createElement('div');
  div.className = `section-form${sec.collapsed ? ' collapsed' : ''}`;
  div.setAttribute('data-id', sec.id);

  div.innerHTML = `
    <div class="section-form-header" onclick="toggleSectionCollapse('${sec.id}')">
      <span class="section-form-icon">${sec.icon}</span>
      <span class="section-form-title">${sec.label}</span>
      <span class="section-form-toggle">▾</span>
    </div>
    <div class="section-form-body" id="body_${sec.id}"></div>
  `;

  const body = div.querySelector(`#body_${sec.id}`);

  switch (sec.type) {
    case 'header': renderHeaderForm(body, sec); break;
    case 'summary': renderSummaryForm(body, sec); break;
    case 'experience': renderExperienceForm(body, sec); break;
    case 'education': renderEducationForm(body, sec); break;
    case 'skills': renderSkillsForm(body, sec); break;
    case 'projects': renderProjectsForm(body, sec); break;
    case 'certifications': renderCertificationsForm(body, sec); break;
    case 'awards': renderAwardsForm(body, sec); break;
    case 'languages': renderLanguagesForm(body, sec); break;
    case 'volunteer': renderVolunteerForm(body, sec); break;
    case 'publications': renderPublicationsForm(body, sec); break;
    case 'custom': renderCustomForm(body, sec); break;
  }

  return div;
}

// Helper to create an input that updates state on change
function makeInput(sec, field, placeholder, type = 'text', extraAttrs = '') {
  const uid = `${sec.id}_${field}`;
  const val = getNestedValue(sec.data, field) ?? '';
  return `<input type="${type}" data-field-id="${uid}" data-sec="${sec.id}" data-field="${field}" 
    placeholder="${placeholder}" value="${escapeAttr(val)}" ${extraAttrs}
    oninput="updateField('${sec.id}','${field}',this.value)" />`;
}

function makeTextarea(sec, field, placeholder, extraClass = '') {
  const uid = `${sec.id}_${field}`;
  const val = getNestedValue(sec.data, field) ?? '';
  return `<textarea data-field-id="${uid}" data-sec="${sec.id}" data-field="${field}" 
    placeholder="${placeholder}" class="${extraClass}"
    oninput="updateField('${sec.id}','${field}',this.value)">${escapeHtml(val)}</textarea>`;
}

function makeEntryInput(sec, entryId, field, placeholder, type = 'text') {
  const entry = sec.data.entries.find(e => e.id === entryId);
  const val = entry?.[field] ?? '';
  return `<input type="${type}" placeholder="${placeholder}" value="${escapeAttr(val)}"
    oninput="updateEntryField('${sec.id}','${entryId}','${field}',this.value)" />`;
}

function makeEntryTextarea(sec, entryId, field, placeholder, extraClass = '') {
  const entry = sec.data.entries.find(e => e.id === entryId);
  const val = entry?.[field] ?? '';
  return `<textarea placeholder="${placeholder}" class="${extraClass}"
    oninput="updateEntryField('${sec.id}','${entryId}','${field}',this.value)">${escapeHtml(val)}</textarea>`;
}

function makeEntrySelect(sec, entryId, field, options) {
  const entry = sec.data.entries.find(e => e.id === entryId);
  const val = entry?.[field] ?? '';
  const opts = options.map(o => `<option ${val === o ? 'selected' : ''}>${o}</option>`).join('');
  return `<select onchange="updateEntryField('${sec.id}','${entryId}','${field}',this.value)">${opts}</select>`;
}

// ---- Specific Form Renderers ----
function renderHeaderForm(body, sec) {
  body.innerHTML = `
    <div class="field-group">${fieldLabel('Full Name')}${makeInput(sec, 'name', 'Your Full Name')}</div>
    <div class="field-group">${fieldLabel('Job Title / Role')}${makeInput(sec, 'title', 'e.g. Senior Software Engineer')}</div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Email')}${makeInput(sec, 'email', 'you@email.com', 'email')}</div>
      <div class="field-group">${fieldLabel('Phone')}${makeInput(sec, 'phone', '+1 (555) 000-0000', 'tel')}</div>
    </div>
    <div class="field-group">${fieldLabel('Location')}${makeInput(sec, 'location', 'City, State, Country')}</div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('LinkedIn URL')}${makeInput(sec, 'linkedin', 'linkedin.com/in/you', 'url')}</div>
      <div class="field-group">${fieldLabel('GitHub / Portfolio')}${makeInput(sec, 'github', 'github.com/you', 'url')}</div>
    </div>
    <div class="field-group">${fieldLabel('Website')}${makeInput(sec, 'website', 'yoursite.com', 'url')}</div>
  `;
}

function renderSummaryForm(body, sec) {
  body.innerHTML = `
    <div class="field-group">
      ${fieldLabel('Professional Summary')}
      ${makeTextarea(sec, 'text', 'Write 2–4 sentences highlighting your experience, skills, and value. ATS tip: include keywords from the job description.', 'tall')}
      <span class="field-hint">✓ ATS tip: include relevant keywords naturally.</span>
    </div>
  `;
}

function renderExperienceForm(body, sec) {
  renderEntryList(body, sec, 'experience', '+ Add Job', entry => `
    <div class="field-row">
      <div class="field-group">${fieldLabel('Job Title')}${makeEntryInput(sec, entry.id, 'title', 'Software Engineer')}</div>
      <div class="field-group">${fieldLabel('Company')}${makeEntryInput(sec, entry.id, 'company', 'Acme Corp')}</div>
    </div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Location')}${makeEntryInput(sec, entry.id, 'location', 'City, Country')}</div>
    </div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Start')}${makeEntryInput(sec, entry.id, 'start', 'Jan 2020')}</div>
      <div class="field-group">${fieldLabel('End')}${makeEntryInput(sec, entry.id, 'end', 'Dec 2023 or Present')}</div>
    </div>
    <div class="field-group">${fieldLabel('Description (optional)')}${makeEntryTextarea(sec, entry.id, 'description', 'Brief description of role...')}</div>
    <div class="field-group">
      ${fieldLabel('Bullet Points (one per line)')}
      ${makeEntryTextarea(sec, entry.id, 'bullets', '• Led a team of 5 engineers...\n• Reduced load time by 30%...')}
      <span class="field-hint">✓ Start bullets with action verbs. Use numbers when possible.</span>
    </div>
  `);
}

function renderEducationForm(body, sec) {
  renderEntryList(body, sec, 'education', '+ Add Education', entry => `
    <div class="field-row">
      <div class="field-group">${fieldLabel('Degree / Qualification')}${makeEntryInput(sec, entry.id, 'degree', 'B.Sc. Computer Science')}</div>
      <div class="field-group">${fieldLabel('Institution')}${makeEntryInput(sec, entry.id, 'institution', 'MIT')}</div>
    </div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Location')}${makeEntryInput(sec, entry.id, 'location', 'City, Country')}</div>
      <div class="field-group">${fieldLabel('GPA (optional)')}${makeEntryInput(sec, entry.id, 'gpa', '3.9/4.0')}</div>
    </div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Start')}${makeEntryInput(sec, entry.id, 'start', '2016')}</div>
      <div class="field-group">${fieldLabel('End')}${makeEntryInput(sec, entry.id, 'end', '2020')}</div>
    </div>
    <div class="field-group">${fieldLabel('Additional Details')}${makeEntryTextarea(sec, entry.id, 'details', 'Honors, relevant coursework, thesis...')}</div>
  `);
}

function renderSkillsForm(body, sec) {
  const entriesHtml = sec.data.entries.map(entry => `
    <div class="entry-card">
      <div class="entry-card-body">
        <div class="field-row">
          <div class="field-group">
            ${fieldLabel('Category')}
            <input type="text" placeholder="e.g. Programming Languages" value="${escapeAttr(entry.category)}"
              oninput="updateEntryField('${sec.id}','${entry.id}','category',this.value)" />
          </div>
        </div>
        <div class="field-group">
          ${fieldLabel('Skills (comma separated)')}
          <input type="text" placeholder="Python, JavaScript, TypeScript, Go..." value="${escapeAttr(entry.items)}"
            oninput="updateEntryField('${sec.id}','${entry.id}','items',this.value)" />
        </div>
        <button class="btn-remove-entry" onclick="removeEntry('${sec.id}','${entry.id}')">✕ Remove</button>
      </div>
    </div>
  `).join('');

  body.innerHTML = `
    <div class="entries-list">${entriesHtml}</div>
    <button class="btn-add-entry" onclick="addEntry('${sec.id}','skills')">+ Add Skill Category</button>
    <span class="field-hint">✓ ATS tip: list exact tool/technology names from job descriptions.</span>
  `;
}

function renderProjectsForm(body, sec) {
  renderEntryList(body, sec, 'projects', '+ Add Project', entry => `
    <div class="field-row">
      <div class="field-group">${fieldLabel('Project Name')}${makeEntryInput(sec, entry.id, 'name', 'My Awesome Project')}</div>
      <div class="field-group">${fieldLabel('Your Role')}${makeEntryInput(sec, entry.id, 'role', 'Lead Developer')}</div>
    </div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Start')}${makeEntryInput(sec, entry.id, 'start', 'Jan 2023')}</div>
      <div class="field-group">${fieldLabel('End')}${makeEntryInput(sec, entry.id, 'end', 'Present')}</div>
    </div>
    <div class="field-group">${fieldLabel('URL (optional)')}${makeEntryInput(sec, entry.id, 'url', 'https://...', 'url')}</div>
    <div class="field-group">${fieldLabel('Description')}${makeEntryTextarea(sec, entry.id, 'description', 'Brief project description...')}</div>
    <div class="field-group">
      ${fieldLabel('Bullet Points (one per line)')}
      ${makeEntryTextarea(sec, entry.id, 'bullets', '• Built with React and Node.js\n• Served 10,000+ users')}
    </div>
  `);
}

function renderCertificationsForm(body, sec) {
  renderEntryList(body, sec, 'certifications', '+ Add Certification', entry => `
    <div class="field-row">
      <div class="field-group">${fieldLabel('Certification Name')}${makeEntryInput(sec, entry.id, 'name', 'AWS Solutions Architect')}</div>
      <div class="field-group">${fieldLabel('Issuing Organization')}${makeEntryInput(sec, entry.id, 'issuer', 'Amazon Web Services')}</div>
    </div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Date')}${makeEntryInput(sec, entry.id, 'date', 'Mar 2023')}</div>
      <div class="field-group">${fieldLabel('Credential ID')}${makeEntryInput(sec, entry.id, 'credentialId', 'ABC-123')}</div>
    </div>
    <div class="field-group">${fieldLabel('URL (optional)')}${makeEntryInput(sec, entry.id, 'url', 'https://...', 'url')}</div>
  `);
}

function renderAwardsForm(body, sec) {
  renderEntryList(body, sec, 'awards', '+ Add Award', entry => `
    <div class="field-row">
      <div class="field-group">${fieldLabel('Award Title')}${makeEntryInput(sec, entry.id, 'title', 'Employee of the Year')}</div>
      <div class="field-group">${fieldLabel('Issuer')}${makeEntryInput(sec, entry.id, 'issuer', 'Company / Organization')}</div>
    </div>
    <div class="field-group">${fieldLabel('Date')}${makeEntryInput(sec, entry.id, 'date', '2022')}</div>
    <div class="field-group">${fieldLabel('Description')}${makeEntryTextarea(sec, entry.id, 'description', 'Brief description of the award...')}</div>
  `);
}

function renderLanguagesForm(body, sec) {
  const entriesHtml = sec.data.entries.map(entry => `
    <div class="entry-card">
      <div class="entry-card-body">
        <div class="field-row">
          <div class="field-group">
            ${fieldLabel('Language')}
            <input type="text" placeholder="e.g. Spanish" value="${escapeAttr(entry.language)}"
              oninput="updateEntryField('${sec.id}','${entry.id}','language',this.value)" />
          </div>
          <div class="field-group">
            ${fieldLabel('Proficiency')}
            ${makeEntrySelect(sec, entry.id, 'proficiency', ['Native','Fluent','Professional','Intermediate','Basic'])}
          </div>
        </div>
        <button class="btn-remove-entry" onclick="removeEntry('${sec.id}','${entry.id}')">✕ Remove</button>
      </div>
    </div>
  `).join('');

  body.innerHTML = `
    <div class="entries-list">${entriesHtml}</div>
    <button class="btn-add-entry" onclick="addEntry('${sec.id}','languages')">+ Add Language</button>
  `;
}

function renderVolunteerForm(body, sec) {
  renderEntryList(body, sec, 'volunteer', '+ Add Volunteer Work', entry => `
    <div class="field-row">
      <div class="field-group">${fieldLabel('Role')}${makeEntryInput(sec, entry.id, 'role', 'Mentor')}</div>
      <div class="field-group">${fieldLabel('Organization')}${makeEntryInput(sec, entry.id, 'organization', 'Red Cross')}</div>
    </div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Start')}${makeEntryInput(sec, entry.id, 'start', 'Jan 2021')}</div>
      <div class="field-group">${fieldLabel('End')}${makeEntryInput(sec, entry.id, 'end', 'Present')}</div>
    </div>
    <div class="field-group">${fieldLabel('Description')}${makeEntryTextarea(sec, entry.id, 'description', 'What you did and achieved...')}</div>
  `);
}

function renderPublicationsForm(body, sec) {
  renderEntryList(body, sec, 'publications', '+ Add Publication', entry => `
    <div class="field-group">${fieldLabel('Title')}${makeEntryInput(sec, entry.id, 'title', 'Paper / Article Title')}</div>
    <div class="field-row">
      <div class="field-group">${fieldLabel('Publisher / Journal')}${makeEntryInput(sec, entry.id, 'publisher', 'IEEE / Medium')}</div>
      <div class="field-group">${fieldLabel('Date')}${makeEntryInput(sec, entry.id, 'date', 'Jun 2023')}</div>
    </div>
    <div class="field-group">${fieldLabel('URL (optional)')}${makeEntryInput(sec, entry.id, 'url', 'https://...', 'url')}</div>
    <div class="field-group">${fieldLabel('Description')}${makeEntryTextarea(sec, entry.id, 'description', 'Brief abstract or description...')}</div>
  `);
}

function renderCustomForm(body, sec) {
  const entriesHtml = sec.data.entries.map(entry => `
    <div class="entry-card">
      <div class="entry-card-body">
        <div class="field-group">
          ${fieldLabel('Title')}
          <input type="text" placeholder="Item title" value="${escapeAttr(entry.title)}"
            oninput="updateEntryField('${sec.id}','${entry.id}','title',this.value)" />
        </div>
        <div class="field-group">
          ${fieldLabel('Description')}
          <textarea placeholder="Description..."
            oninput="updateEntryField('${sec.id}','${entry.id}','description',this.value)">${escapeHtml(entry.description)}</textarea>
        </div>
        <button class="btn-remove-entry" onclick="removeEntry('${sec.id}','${entry.id}')">✕ Remove</button>
      </div>
    </div>
  `).join('');

  body.innerHTML = `
    <div class="field-group">
      ${fieldLabel('Section Title')}
      <input type="text" placeholder="e.g. Interests, References..." value="${escapeAttr(sec.data.sectionTitle)}"
        oninput="updateField('${sec.id}','sectionTitle',this.value)" />
    </div>
    <div class="field-group">
      ${fieldLabel('Free Text (optional)')}
      <textarea placeholder="Add any free-form content here..."
        oninput="updateField('${sec.id}','freeText',this.value)">${escapeHtml(sec.data.freeText)}</textarea>
    </div>
    <div class="entries-list">${entriesHtml}</div>
    <button class="btn-add-entry" onclick="addEntry('${sec.id}','custom')">+ Add Entry</button>
  `;
}

function renderEntryList(body, sec, type, addLabel, entryTemplate) {
  const entriesHtml = sec.data.entries.map((entry, idx) => {
    const label = getEntryLabel(type, entry, idx);
    return `
      <div class="entry-card" id="ec_${entry.id}">
        <div class="entry-card-header" onclick="toggleEntryCard('${entry.id}')">
          <span class="entry-label">${label}</span>
          <button class="btn-remove-entry" onclick="event.stopPropagation();removeEntry('${sec.id}','${entry.id}')">✕</button>
          <span class="entry-toggle">▾</span>
        </div>
        <div class="entry-card-body">
          ${entryTemplate(entry)}
        </div>
      </div>
    `;
  }).join('');

  body.innerHTML = `
    <div class="entries-list">${entriesHtml}</div>
    <button class="btn-add-entry" onclick="addEntry('${sec.id}','${type}')">${addLabel}</button>
  `;
}

function toggleEntryCard(id) {
  const card = document.getElementById('ec_' + id);
  if (card) card.classList.toggle('collapsed');
}

function getEntryLabel(type, entry, idx) {
  switch (type) {
    case 'experience': return entry.title || entry.company || `Job ${idx + 1}`;
    case 'education': return entry.degree || entry.institution || `Education ${idx + 1}`;
    case 'projects': return entry.name || `Project ${idx + 1}`;
    case 'certifications': return entry.name || `Certification ${idx + 1}`;
    case 'awards': return entry.title || `Award ${idx + 1}`;
    case 'languages': return entry.language || `Language ${idx + 1}`;
    case 'volunteer': return entry.role || entry.organization || `Volunteer ${idx + 1}`;
    case 'publications': return entry.title || `Publication ${idx + 1}`;
    default: return `Entry ${idx + 1}`;
  }
}

// ---- Style Form ----
function buildStyleForm() {
  const colors = [
    '#1A1814', '#2563EB', '#DC2626', '#16A34A',
    '#7C3AED', '#D97706', '#0891B2', '#C8590A', '#374151'
  ];
  const colorDots = colors.map(c => `
    <span class="color-option${state.styles.accentColor === c ? ' selected' : ''}"
      style="background:${c}" onclick="setAccentColor('${c}')" title="${c}"></span>
  `).join('');

  const fonts = [
    { id: 'sans', label: 'Sans-Serif' },
    { id: 'serif', label: 'Serif' },
    { id: 'mono', label: 'Monospace' },
  ];
  const fontBtns = fonts.map(f => `
    <button class="font-option${state.styles.font === f.id ? ' selected' : ''}"
      onclick="setFont('${f.id}')" style="${f.id === 'serif' ? 'font-family:Georgia,serif' : f.id === 'mono' ? 'font-family:monospace' : ''}">${f.label}</button>
  `).join('');

  const div = document.createElement('div');
  div.className = 'section-form';
  div.innerHTML = `
    <div class="section-form-header" onclick="this.parentElement.classList.toggle('collapsed')">
      <span class="section-form-icon">🎨</span>
      <span class="section-form-title">Style Settings</span>
      <span class="section-form-toggle">▾</span>
    </div>
    <div class="section-form-body">
      <div class="style-controls">
        <span class="style-label">Accent Color</span>
        ${colorDots}
      </div>
      <div class="style-controls">
        <span class="style-label">Font Style</span>
        ${fontBtns}
      </div>
    </div>
  `;
  return div;
}

// ---- State Update ----
function updateField(secId, field, value) {
  const sec = state.sections.find(s => s.id === secId);
  if (!sec) return;
  setNestedValue(sec.data, field, value);
  renderNavAndPreview();
}

function updateEntryField(secId, entryId, field, value) {
  const sec = state.sections.find(s => s.id === secId);
  if (!sec) return;
  const entry = sec.data.entries?.find(e => e.id === entryId);
  if (entry) { entry[field] = value; }
  renderNavAndPreview();
}

function addEntry(secId, type) {
  const sec = state.sections.find(s => s.id === secId);
  if (!sec) return;
  if (!sec.data.entries) sec.data.entries = [];
  if (type === 'skills') {
    sec.data.entries.push({ id: entryId(), category: '', items: '' });
  } else if (type === 'custom') {
    sec.data.entries.push({ id: entryId(), title: '', description: '' });
  } else {
    sec.data.entries.push(createDefaultEntry(type));
  }
  renderAll();
}

function removeEntry(secId, eId) {
  const sec = state.sections.find(s => s.id === secId);
  if (!sec) return;
  sec.data.entries = sec.data.entries.filter(e => e.id !== eId);
  renderAll();
}

function setAccentColor(color) {
  state.styles.accentColor = color;
  renderForms();
  renderPreview();
}
function setFont(font) {
  state.styles.font = font;
  renderForms();
  renderPreview();
}

function renderNavAndPreview() {
  renderNav();
  renderPreview();
}

// ---- Preview Renderer ----
function renderPreview() {
  const preview = document.getElementById('resumePreview');
  const color = state.styles.accentColor;
  const fontClass = `font-${state.styles.font}`;

  const header = state.sections.find(s => s.type === 'header');
  const hasContent = header?.data?.name || state.sections.some(s => s.type !== 'header');

  if (!hasContent && !header?.data?.name) {
    preview.innerHTML = `<div class="empty-state"><div class="empty-icon">◈</div><p>Fill in your details on the left<br>to see your resume here.</p></div>`;
    preview.className = `resume-page ${fontClass}`;
    return;
  }

  let html = '';

  state.sections.forEach(sec => {
    switch (sec.type) {
      case 'header': html += renderPreviewHeader(sec, color); break;
      case 'summary': html += renderPreviewSummary(sec, color); break;
      case 'experience': html += renderPreviewExperience(sec, color); break;
      case 'education': html += renderPreviewEducation(sec, color); break;
      case 'skills': html += renderPreviewSkills(sec, color); break;
      case 'projects': html += renderPreviewProjects(sec, color); break;
      case 'certifications': html += renderPreviewCertifications(sec, color); break;
      case 'awards': html += renderPreviewAwards(sec, color); break;
      case 'languages': html += renderPreviewLanguages(sec, color); break;
      case 'volunteer': html += renderPreviewVolunteer(sec, color); break;
      case 'publications': html += renderPreviewPublications(sec, color); break;
      case 'custom': html += renderPreviewCustom(sec, color); break;
    }
  });

  preview.className = `resume-page ${fontClass}`;
  preview.innerHTML = html;
}

function sectionTitle(label, color) {
  return `<div class="rv-section-title" style="color:${color};border-color:${color}">${label}</div>`;
}

function renderPreviewHeader(sec, color) {
  const d = sec.data;
  if (!d.name && !d.email) return '';
  const contacts = [];
  if (d.email) contacts.push(d.email);
  if (d.phone) contacts.push(d.phone);
  if (d.location) contacts.push(d.location);
  if (d.linkedin) contacts.push(d.linkedin);
  if (d.github) contacts.push(d.github);
  if (d.website) contacts.push(d.website);

  return `
    <div class="rv-header">
      ${d.name ? `<div class="rv-name" style="color:${color}">${escapeHtml(d.name)}</div>` : ''}
      ${d.title ? `<div class="rv-title">${escapeHtml(d.title)}</div>` : ''}
      ${contacts.length ? `<div class="rv-contact" style="border-color:${color}">
        ${contacts.map(c => `<span class="rv-contact-item">${escapeHtml(c)}</span>`).join('<span class="rv-contact-sep">·</span>')}
      </div>` : ''}
    </div>
  `;
}

function renderPreviewSummary(sec, color) {
  if (!sec.data.text) return '';
  return `<div class="rv-section">
    ${sectionTitle('Summary', color)}
    <div class="rv-summary">${escapeHtml(sec.data.text)}</div>
  </div>`;
}

function renderPreviewExperience(sec, color) {
  const entries = sec.data.entries?.filter(e => e.title || e.company) ?? [];
  if (!entries.length) return '';
  const items = entries.map(e => {
    const bullets = (e.bullets || '').split('\n').map(b => b.trim()).filter(Boolean);
    return `<div class="rv-entry">
      <div class="rv-entry-header">
        <span class="rv-entry-title">${escapeHtml(e.title)}</span>
        <span class="rv-entry-date">${escapeHtml([e.start, e.end].filter(Boolean).join(' – '))}</span>
      </div>
      ${(e.company || e.location) ? `<div class="rv-entry-subtitle">${[e.company, e.location].filter(Boolean).map(escapeHtml).join(' · ')}</div>` : ''}
      ${e.description ? `<div class="rv-entry-desc">${escapeHtml(e.description)}</div>` : ''}
      ${bullets.length ? `<ul class="rv-entry-bullets">${bullets.map(b => `<li>${escapeHtml(b.replace(/^[•\-–*]\s*/, ''))}</li>`).join('')}</ul>` : ''}
    </div>`;
  }).join('');
  return `<div class="rv-section">${sectionTitle('Experience', color)}${items}</div>`;
}

function renderPreviewEducation(sec, color) {
  const entries = sec.data.entries?.filter(e => e.degree || e.institution) ?? [];
  if (!entries.length) return '';
  const items = entries.map(e => `<div class="rv-entry">
    <div class="rv-entry-header">
      <span class="rv-entry-title">${escapeHtml(e.degree)}</span>
      <span class="rv-entry-date">${escapeHtml([e.start, e.end].filter(Boolean).join(' – '))}</span>
    </div>
    ${(e.institution || e.location) ? `<div class="rv-entry-subtitle">${[e.institution, e.location].filter(Boolean).map(escapeHtml).join(' · ')}${e.gpa ? ` · GPA: ${escapeHtml(e.gpa)}` : ''}</div>` : ''}
    ${e.details ? `<div class="rv-entry-desc">${escapeHtml(e.details)}</div>` : ''}
  </div>`).join('');
  return `<div class="rv-section">${sectionTitle('Education', color)}${items}</div>`;
}

function renderPreviewSkills(sec, color) {
  const entries = sec.data.entries?.filter(e => e.items) ?? [];
  if (!entries.length) return '';
  const rows = entries.map(e => `<div class="rv-skill-row">
    ${e.category ? `<span class="rv-skill-cat">${escapeHtml(e.category)}:</span>` : ''}
    <span class="rv-skill-items">${escapeHtml(e.items)}</span>
  </div>`).join('');
  return `<div class="rv-section">${sectionTitle('Skills', color)}<div class="rv-skills-grid">${rows}</div></div>`;
}

function renderPreviewProjects(sec, color) {
  const entries = sec.data.entries?.filter(e => e.name) ?? [];
  if (!entries.length) return '';
  const items = entries.map(e => {
    const bullets = (e.bullets || '').split('\n').map(b => b.trim()).filter(Boolean);
    return `<div class="rv-entry">
      <div class="rv-entry-header">
        <span class="rv-entry-title">${escapeHtml(e.name)}${e.role ? ` — ${escapeHtml(e.role)}` : ''}</span>
        <span class="rv-entry-date">${escapeHtml([e.start, e.end].filter(Boolean).join(' – '))}</span>
      </div>
      ${e.url ? `<div class="rv-entry-subtitle">${escapeHtml(e.url)}</div>` : ''}
      ${e.description ? `<div class="rv-entry-desc">${escapeHtml(e.description)}</div>` : ''}
      ${bullets.length ? `<ul class="rv-entry-bullets">${bullets.map(b => `<li>${escapeHtml(b.replace(/^[•\-–*]\s*/, ''))}</li>`).join('')}</ul>` : ''}
    </div>`;
  }).join('');
  return `<div class="rv-section">${sectionTitle('Projects', color)}${items}</div>`;
}

function renderPreviewCertifications(sec, color) {
  const entries = sec.data.entries?.filter(e => e.name) ?? [];
  if (!entries.length) return '';
  const items = entries.map(e => `<div class="rv-entry">
    <div class="rv-entry-header">
      <span class="rv-entry-title">${escapeHtml(e.name)}</span>
      <span class="rv-entry-date">${escapeHtml(e.date)}</span>
    </div>
    <div class="rv-entry-subtitle">${[e.issuer, e.credentialId ? `ID: ${e.credentialId}` : ''].filter(Boolean).map(escapeHtml).join(' · ')}</div>
  </div>`).join('');
  return `<div class="rv-section">${sectionTitle('Certifications', color)}${items}</div>`;
}

function renderPreviewAwards(sec, color) {
  const entries = sec.data.entries?.filter(e => e.title) ?? [];
  if (!entries.length) return '';
  const items = entries.map(e => `<div class="rv-entry">
    <div class="rv-entry-header">
      <span class="rv-entry-title">${escapeHtml(e.title)}</span>
      <span class="rv-entry-date">${escapeHtml(e.date)}</span>
    </div>
    ${e.issuer ? `<div class="rv-entry-subtitle">${escapeHtml(e.issuer)}</div>` : ''}
    ${e.description ? `<div class="rv-entry-desc">${escapeHtml(e.description)}</div>` : ''}
  </div>`).join('');
  return `<div class="rv-section">${sectionTitle('Awards', color)}${items}</div>`;
}

function renderPreviewLanguages(sec, color) {
  const entries = sec.data.entries?.filter(e => e.language) ?? [];
  if (!entries.length) return '';
  const tags = entries.map(e => `<span class="rv-tag">${escapeHtml(e.language)} — ${escapeHtml(e.proficiency)}</span>`).join('');
  return `<div class="rv-section">${sectionTitle('Languages', color)}<div class="rv-inline-list">${tags}</div></div>`;
}

function renderPreviewVolunteer(sec, color) {
  const entries = sec.data.entries?.filter(e => e.role || e.organization) ?? [];
  if (!entries.length) return '';
  const items = entries.map(e => `<div class="rv-entry">
    <div class="rv-entry-header">
      <span class="rv-entry-title">${escapeHtml(e.role)}</span>
      <span class="rv-entry-date">${escapeHtml([e.start, e.end].filter(Boolean).join(' – '))}</span>
    </div>
    ${e.organization ? `<div class="rv-entry-subtitle">${escapeHtml(e.organization)}</div>` : ''}
    ${e.description ? `<div class="rv-entry-desc">${escapeHtml(e.description)}</div>` : ''}
  </div>`).join('');
  return `<div class="rv-section">${sectionTitle('Volunteer', color)}${items}</div>`;
}

function renderPreviewPublications(sec, color) {
  const entries = sec.data.entries?.filter(e => e.title) ?? [];
  if (!entries.length) return '';
  const items = entries.map(e => `<div class="rv-entry">
    <div class="rv-entry-header">
      <span class="rv-entry-title">${escapeHtml(e.title)}</span>
      <span class="rv-entry-date">${escapeHtml(e.date)}</span>
    </div>
    ${e.publisher ? `<div class="rv-entry-subtitle">${escapeHtml(e.publisher)}</div>` : ''}
    ${e.description ? `<div class="rv-entry-desc">${escapeHtml(e.description)}</div>` : ''}
  </div>`).join('');
  return `<div class="rv-section">${sectionTitle('Publications', color)}${items}</div>`;
}

function renderPreviewCustom(sec, color) {
  const title = sec.data.sectionTitle || 'Custom Section';
  const entries = sec.data.entries?.filter(e => e.title || e.description) ?? [];
  const freeText = sec.data.freeText;
  if (!entries.length && !freeText) return '';
  let html = `<div class="rv-section">${sectionTitle(title, color)}`;
  if (freeText) html += `<div class="rv-text-block">${escapeHtml(freeText)}</div>`;
  if (entries.length) {
    html += entries.map(e => `<div class="rv-entry">
      ${e.title ? `<div class="rv-entry-title">${escapeHtml(e.title)}</div>` : ''}
      ${e.description ? `<div class="rv-entry-desc">${escapeHtml(e.description)}</div>` : ''}
    </div>`).join('');
  }
  html += '</div>';
  return html;
}

// ---- Modal ----
function buildSectionTypeGrid() {
  const grid = document.getElementById('sectionTypeGrid');
  SECTION_TYPES.forEach(st => {
    const card = document.createElement('div');
    card.className = 'section-type-card';
    card.innerHTML = `
      <span class="stc-icon">${st.icon}</span>
      <span class="stc-label">${st.label}</span>
      <span class="stc-desc">${st.desc}</span>
    `;
    card.addEventListener('click', () => addSection(st.type));
    grid.appendChild(card);
  });
}

function openAddSectionModal() {
  document.getElementById('addSectionModal').classList.add('open');
}
function closeAddSectionModal() {
  document.getElementById('addSectionModal').classList.remove('open');
}
document.getElementById('addSectionModal').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeAddSectionModal();
});

// ---- Mobile Preview Toggle ----
function togglePreview() {
  document.getElementById('previewPanel').classList.toggle('show-mobile');
}

// ---- Downloads ----
function getFilename(ext) {
  const header = state.sections.find(s => s.type === 'header');
  const name = (header?.data?.name || 'Resume').replace(/\s+/g, '_');
  return `${name}_Resume.${ext}`;
}

function downloadPDF() {
  // Build a clean off-screen container to avoid layout artifacts
  const wrapper = document.createElement('div');
  wrapper.style.cssText = [
    'position:fixed', 'left:-9999px', 'top:0',
    'width:794px', 'background:white', 'z-index:-1'
  ].join(';');

  const el = document.getElementById('resumePreview').cloneNode(true);
  // Strip box-shadow and reset geometry so html2canvas measures correctly
  el.style.cssText = [
    'width:794px', 'min-height:unset', 'height:auto',
    'padding:48px 52px', 'box-shadow:none',
    'margin:0', 'background:white', 'font-size:10.5pt'
  ].join(';');
  // Remove the empty-state placeholder if present
  const emptyState = el.querySelector('.empty-state');
  if (emptyState) emptyState.remove();

  wrapper.appendChild(el);
  document.body.appendChild(wrapper);

  const opt = {
    margin:      [0, 0, 0, 0],
    filename:    getFilename('pdf'),
    image:       { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, letterRendering: true, scrollX: 0, scrollY: 0 },
    jsPDF:       { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak:   { mode: 'css', before: '.page-break' }
  };

  html2pdf()
    .set(opt)
    .from(el)
    .save()
    .finally(() => document.body.removeChild(wrapper));
}

function downloadDOCX() {
  const { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel, BorderStyle, WidthType } = docx;
  const color = state.styles.accentColor.replace('#', '').toUpperCase();
  const children = [];

  const hr = () => new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color, space: 1 } },
    spacing: { before: 0, after: 0 }
  });

  // Heading style
  const secTitle = (text) => [
    new Paragraph({
      children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 20, color, font: 'Arial' })],
      spacing: { before: 180, after: 60 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color, space: 2 } }
    })
  ];

  state.sections.forEach(sec => {
    switch (sec.type) {
      case 'header': {
        const d = sec.data;
        if (d.name) children.push(new Paragraph({
          children: [new TextRun({ text: d.name, bold: true, size: 48, font: 'Arial', color })],
          alignment: AlignmentType.LEFT, spacing: { after: 40 }
        }));
        if (d.title) children.push(new Paragraph({
          children: [new TextRun({ text: d.title, italics: true, size: 22, color: '555555', font: 'Arial' })],
          spacing: { after: 80 }
        }));
        const contacts = [d.email, d.phone, d.location, d.linkedin, d.github, d.website].filter(Boolean);
        if (contacts.length) children.push(new Paragraph({
          children: [new TextRun({ text: contacts.join('  ·  '), size: 18, font: 'Arial', color: '333333' })],
          spacing: { after: 120 }
        }));
        break;
      }
      case 'summary': {
        if (!sec.data.text) break;
        children.push(...secTitle('Summary'));
        children.push(new Paragraph({ children: [new TextRun({ text: sec.data.text, size: 19, font: 'Arial' })], spacing: { after: 80 } }));
        break;
      }
      case 'experience': {
        const entries = sec.data.entries?.filter(e => e.title || e.company) ?? [];
        if (!entries.length) break;
        children.push(...secTitle('Experience'));
        entries.forEach(e => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: e.title || '', bold: true, size: 20, font: 'Arial' }),
              new TextRun({ text: e.start || e.end ? `   ${[e.start, e.end].filter(Boolean).join(' – ')}` : '', size: 18, font: 'Arial', color: '555555' })
            ], spacing: { before: 80, after: 20 }
          }));
          if (e.company || e.location) children.push(new Paragraph({
            children: [new TextRun({ text: [e.company, e.location].filter(Boolean).join(' · '), italics: true, size: 18, font: 'Arial', color: '444444' })],
            spacing: { after: 30 }
          }));
          if (e.description) children.push(new Paragraph({ children: [new TextRun({ text: e.description, size: 18, font: 'Arial' })], spacing: { after: 30 } }));
          const bullets = (e.bullets || '').split('\n').map(b => b.trim()).filter(Boolean);
          bullets.forEach(b => children.push(new Paragraph({
            children: [new TextRun({ text: '• ' + b.replace(/^[•\-–*]\s*/, ''), size: 18, font: 'Arial' })],
            spacing: { after: 20 }, indent: { left: 360 }
          })));
        });
        break;
      }
      case 'education': {
        const entries = sec.data.entries?.filter(e => e.degree || e.institution) ?? [];
        if (!entries.length) break;
        children.push(...secTitle('Education'));
        entries.forEach(e => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: e.degree || '', bold: true, size: 20, font: 'Arial' }),
              new TextRun({ text: e.start || e.end ? `   ${[e.start, e.end].filter(Boolean).join(' – ')}` : '', size: 18, font: 'Arial', color: '555555' })
            ], spacing: { before: 80, after: 20 }
          }));
          const sub = [e.institution, e.location, e.gpa ? `GPA: ${e.gpa}` : ''].filter(Boolean).join(' · ');
          if (sub) children.push(new Paragraph({ children: [new TextRun({ text: sub, italics: true, size: 18, font: 'Arial', color: '444444' })], spacing: { after: 20 } }));
          if (e.details) children.push(new Paragraph({ children: [new TextRun({ text: e.details, size: 18, font: 'Arial' })], spacing: { after: 20 } }));
        });
        break;
      }
      case 'skills': {
        const entries = sec.data.entries?.filter(e => e.items) ?? [];
        if (!entries.length) break;
        children.push(...secTitle('Skills'));
        entries.forEach(e => {
          children.push(new Paragraph({
            children: [
              e.category ? new TextRun({ text: e.category + ': ', bold: true, size: 18, font: 'Arial' }) : new TextRun(''),
              new TextRun({ text: e.items, size: 18, font: 'Arial' })
            ], spacing: { after: 30 }
          }));
        });
        break;
      }
      case 'certifications': {
        const entries = sec.data.entries?.filter(e => e.name) ?? [];
        if (!entries.length) break;
        children.push(...secTitle('Certifications'));
        entries.forEach(e => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: e.name, bold: true, size: 20, font: 'Arial' }),
              e.date ? new TextRun({ text: `   ${e.date}`, size: 18, font: 'Arial', color: '555555' }) : new TextRun('')
            ], spacing: { before: 60, after: 20 }
          }));
          const sub = [e.issuer, e.credentialId ? `ID: ${e.credentialId}` : ''].filter(Boolean).join(' · ');
          if (sub) children.push(new Paragraph({ children: [new TextRun({ text: sub, italics: true, size: 18, font: 'Arial', color: '444444' })], spacing: { after: 20 } }));
        });
        break;
      }
      case 'languages': {
        const entries = sec.data.entries?.filter(e => e.language) ?? [];
        if (!entries.length) break;
        children.push(...secTitle('Languages'));
        children.push(new Paragraph({
          children: [new TextRun({ text: entries.map(e => `${e.language} (${e.proficiency})`).join('   ·   '), size: 18, font: 'Arial' })],
          spacing: { after: 80 }
        }));
        break;
      }
      case 'projects': {
        const entries = sec.data.entries?.filter(e => e.name) ?? [];
        if (!entries.length) break;
        children.push(...secTitle('Projects'));
        entries.forEach(e => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: e.name + (e.role ? ` — ${e.role}` : ''), bold: true, size: 20, font: 'Arial' }),
              e.start || e.end ? new TextRun({ text: `   ${[e.start, e.end].filter(Boolean).join(' – ')}`, size: 18, color: '555555', font: 'Arial' }) : new TextRun('')
            ], spacing: { before: 80, after: 20 }
          }));
          if (e.url) children.push(new Paragraph({ children: [new TextRun({ text: e.url, italics: true, size: 17, font: 'Arial', color: '444444' })], spacing: { after: 20 } }));
          if (e.description) children.push(new Paragraph({ children: [new TextRun({ text: e.description, size: 18, font: 'Arial' })], spacing: { after: 20 } }));
          const bullets = (e.bullets || '').split('\n').map(b => b.trim()).filter(Boolean);
          bullets.forEach(b => children.push(new Paragraph({
            children: [new TextRun({ text: '• ' + b.replace(/^[•\-–*]\s*/, ''), size: 18, font: 'Arial' })],
            spacing: { after: 20 }, indent: { left: 360 }
          })));
        });
        break;
      }
      default: {
        // Awards, Volunteer, Publications, Custom
        const label = sec.type === 'custom' ? (sec.data.sectionTitle || 'Custom') : sec.label;
        const entries = sec.data.entries?.filter(e => Object.values(e).some(v => v && typeof v === 'string')) ?? [];
        const freeText = sec.data.freeText;
        if (!entries.length && !freeText) break;
        children.push(...secTitle(label));
        if (freeText) children.push(new Paragraph({ children: [new TextRun({ text: freeText, size: 18, font: 'Arial' })], spacing: { after: 60 } }));
        entries.forEach(e => {
          const titleVal = e.title || e.role || e.name || '';
          const dateVal = e.date || [e.start, e.end].filter(Boolean).join(' – ') || '';
          const subVal = [e.issuer, e.organization, e.publisher].filter(Boolean).join(' · ');
          const descVal = e.description || '';
          if (titleVal) children.push(new Paragraph({
            children: [
              new TextRun({ text: titleVal, bold: true, size: 20, font: 'Arial' }),
              dateVal ? new TextRun({ text: `   ${dateVal}`, size: 18, color: '555555', font: 'Arial' }) : new TextRun('')
            ], spacing: { before: 60, after: 20 }
          }));
          if (subVal) children.push(new Paragraph({ children: [new TextRun({ text: subVal, italics: true, size: 18, font: 'Arial', color: '444444' })], spacing: { after: 20 } }));
          if (descVal) children.push(new Paragraph({ children: [new TextRun({ text: descVal, size: 18, font: 'Arial' })], spacing: { after: 20 } }));
        });
      }
    }
  });

  const doc = new Document({
    sections: [{
      properties: {
        page: { size: { width: 12240, height: 15840 }, margin: { top: 1008, right: 1008, bottom: 1008, left: 1008 } }
      },
      children
    }]
  });

  Packer.toBlob(doc).then(blob => saveAs(blob, getFilename('docx')));
}

function downloadTXT() {
  let txt = '';
  state.sections.forEach(sec => {
    switch (sec.type) {
      case 'header': {
        const d = sec.data;
        if (d.name) txt += d.name + '\n';
        if (d.title) txt += d.title + '\n';
        const contacts = [d.email, d.phone, d.location, d.linkedin, d.github, d.website].filter(Boolean);
        if (contacts.length) txt += contacts.join(' | ') + '\n';
        txt += '\n';
        break;
      }
      case 'summary': {
        if (!sec.data.text) break;
        txt += 'SUMMARY\n' + '-'.repeat(30) + '\n';
        txt += sec.data.text + '\n\n';
        break;
      }
      case 'experience': {
        const entries = sec.data.entries?.filter(e => e.title || e.company) ?? [];
        if (!entries.length) break;
        txt += 'EXPERIENCE\n' + '-'.repeat(30) + '\n';
        entries.forEach(e => {
          txt += `${e.title || ''} | ${e.company || ''} | ${[e.start, e.end].filter(Boolean).join(' - ')}\n`;
          if (e.location) txt += e.location + '\n';
          if (e.description) txt += e.description + '\n';
          const bullets = (e.bullets || '').split('\n').filter(Boolean);
          bullets.forEach(b => txt += `  ${b}\n`);
          txt += '\n';
        });
        break;
      }
      case 'education': {
        const entries = sec.data.entries?.filter(e => e.degree || e.institution) ?? [];
        if (!entries.length) break;
        txt += 'EDUCATION\n' + '-'.repeat(30) + '\n';
        entries.forEach(e => {
          txt += `${e.degree || ''} | ${e.institution || ''} | ${[e.start, e.end].filter(Boolean).join(' - ')}\n`;
          if (e.gpa) txt += `GPA: ${e.gpa}\n`;
          if (e.details) txt += e.details + '\n';
          txt += '\n';
        });
        break;
      }
      case 'skills': {
        const entries = sec.data.entries?.filter(e => e.items) ?? [];
        if (!entries.length) break;
        txt += 'SKILLS\n' + '-'.repeat(30) + '\n';
        entries.forEach(e => {
          txt += (e.category ? `${e.category}: ` : '') + e.items + '\n';
        });
        txt += '\n';
        break;
      }
      default: {
        const label = (sec.data.sectionTitle || sec.label || '').toUpperCase();
        txt += label + '\n' + '-'.repeat(30) + '\n';
        if (sec.data.text) txt += sec.data.text + '\n';
        if (sec.data.freeText) txt += sec.data.freeText + '\n';
        (sec.data.entries || []).forEach(e => {
          const parts = [e.title, e.name, e.role, e.degree, e.language].filter(Boolean);
          if (parts.length) txt += parts.join(' | ') + '\n';
          if (e.description) txt += e.description + '\n';
          txt += '\n';
        });
      }
    }
  });

  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  saveAs(blob, getFilename('txt'));
}

function downloadJSON() {
  const data = JSON.stringify({ state }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  saveAs(blob, getFilename('json'));
}

function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed.state) {
        state = parsed.state;
        renderAll();
      } else {
        alert('Invalid JSON format. Please use a file exported from ResumeForge.');
      }
    } catch {
      alert('Failed to parse JSON file.');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ---- Utilities ----
function fieldLabel(text) {
  return `<label>${text}</label>`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  if (!str) return '';
  return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

function setNestedValue(obj, path, value) {
  const keys = path.split('.');
  let current = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    current = current[keys[i]];
  }
  current[keys[keys.length - 1]] = value;
}
