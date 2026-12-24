/**
 * Her Kafadan Bir Ses — Standart Blok Render Motoru
 * Tüm aylar aynı şablon fonksiyonlarıyla çizilir; yeni ay eklemek için sadece JSON verisi yeterlidir.
 */
(function (global) {
  'use strict';

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeAssetPath(val) {
    if (typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (trimmed.includes('..')) return '';
    return /^assets\/[a-zA-Z0-9._/-]+$/.test(trimmed) ? trimmed : '';
  }

  function safeExternalUrl(val) {
    if (typeof val !== 'string') return '#';
    try {
      const parsed = new URL(val.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
      return '#';
    } catch {
      return '#';
    }
  }

  function safeCssColor(val, fallback) {
    if (typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())) {
      return val.trim();
    }
    return fallback || '#14335c';
  }

  function formatRichText(text) {
    if (!text) return '';
    const safe = esc(text);
    // Support simple **bold** and *italic* markdown tokens safely
    return safe
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br />');
  }

  function buildSearchAttr(parts) {
    return esc(parts.filter(Boolean).join(' ').toLocaleLowerCase('tr-TR'));
  }

  function renderSignature(student, grade, school, extra) {
    if (!student && !grade) return '';
    const label = [student, grade].filter(Boolean).join(' • ');
    return `
      <div class="student-signature">
        <span class="signature-line" aria-hidden="true"></span>
        <div class="signature-meta">
          <strong class="signature-name">${esc(label)}</strong>
          ${school ? `<span class="signature-school">${esc(school)}</span>` : ''}
          ${extra ? `<span class="signature-extra">${esc(extra)}</span>` : ''}
        </div>
      </div>
    `;
  }

  function renderZoomImage(src, alt, caption, className = '') {
    const safeSrc = safeAssetPath(src);
    if (!safeSrc) return '';
    const cap = caption || alt || '';
    return `
      <figure class="media-figure ${className}">
        <button type="button" class="zoom-trigger" data-lightbox-src="${esc(safeSrc)}" data-lightbox-caption="${esc(cap)}" aria-label="Görseli büyüt: ${esc(alt || 'Fotoğraf')}">
          <img src="${esc(safeSrc)}" alt="${esc(alt || '')}" loading="lazy" decoding="async" />
          <span class="zoom-hint" aria-hidden="true">Büyüt</span>
        </button>
        ${caption ? `<figcaption>${formatRichText(caption)}</figcaption>` : ''}
      </figure>
    `;
  }

  function renderBanner(section, monthMeta) {
    const banner = section.banner;
    if (!banner) return '';
    const style = banner.style || monthMeta.themeStyle || 'themed';
    const eyebrow = banner.eyebrow || '';
    const title = banner.title || section.title || '';
    const subtitle = banner.subtitle || '';
    const safeBannerImg = safeAssetPath(banner.bannerImage);

    if ((style === 'memorial' || banner.hasEmbeddedTitle) && safeBannerImg && banner.hasEmbeddedTitle) {
      return `
        <div class="section-banner banner-artwork" style="--banner-bg: url('${esc(safeBannerImg)}')">
          <div class="banner-artwork-backdrop" aria-hidden="true"></div>
          <div class="banner-artwork-frame">
            <h2 class="sr-only">${esc(title)}</h2>
            <img
              class="banner-artwork-img"
              src="${esc(safeBannerImg)}"
              alt="${esc(title)}${subtitle ? ` — ${esc(subtitle)}` : ''}"
              decoding="async"
            />
          </div>
          ${(eyebrow || subtitle) ? `
            <div class="banner-artwork-bar">
              <div class="container banner-artwork-bar-inner">
                ${eyebrow ? `<span class="banner-eyebrow-light">${esc(eyebrow)}</span>` : ''}
                ${subtitle ? `<p class="banner-artwork-sub">${esc(subtitle)}</p>` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    if (style === 'memorial') {
      const bgStyle = safeBannerImg
        ? `style="background-image: url('${esc(safeBannerImg)}')"`
        : '';
      return `
        <div class="section-banner banner-memorial" ${bgStyle}>
          <div class="banner-memorial-overlay">
            <div class="banner-memorial-content">
              ${eyebrow ? `<span class="banner-eyebrow-light">${esc(eyebrow)}</span>` : ''}
              <h2 class="banner-memorial-title">${esc(title)}</h2>
              ${subtitle ? `<p class="banner-memorial-sub">${esc(subtitle)}</p>` : ''}
            </div>
          </div>
        </div>
      `;
    }

    if (style === 'grid-red') {
      return `
        <div class="section-banner banner-grid-red">
          <div class="banner-note-card">
            <span class="note-tape" aria-hidden="true"></span>
            <span class="note-burst" aria-hidden="true">
              <i></i><i></i><i></i>
            </span>
            ${eyebrow ? `<span class="note-eyebrow">${esc(eyebrow)}</span>` : ''}
            <h2 class="note-title">${esc(title)}</h2>
            ${subtitle ? `<p class="note-sub">${esc(subtitle)}</p>` : ''}
            <span class="note-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
      `;
    }

    if (style === 'botanical') {
      const bgStyle = safeBannerImg
        ? `style="background-image: url('${esc(safeBannerImg)}')"`
        : '';
      return `
        <div class="section-banner banner-botanical" ${bgStyle}>
          <div class="banner-botanical-shade" aria-hidden="true"></div>
          <div class="banner-pin-card">
            <span class="pin-dot" aria-hidden="true"></span>
            ${eyebrow ? `<span class="pin-eyebrow">${esc(eyebrow)}</span>` : ''}
            <h2 class="pin-title">${esc(title)}</h2>
            ${subtitle ? `<p class="pin-sub">${esc(subtitle)}</p>` : ''}
          </div>
        </div>
      `;
    }

    if (style === 'photo') {
      const bgStyle = safeBannerImg
        ? `style="background-image: url('${esc(safeBannerImg)}')"`
        : '';
      return `
        <div class="section-banner banner-photo" ${bgStyle}>
          <div class="banner-photo-overlay">
            ${eyebrow ? `<span class="banner-eyebrow-light">${esc(eyebrow)}</span>` : ''}
            <h2 class="banner-photo-title">${esc(title)}</h2>
            ${subtitle ? `<p class="banner-photo-sub">${esc(subtitle)}</p>` : ''}
          </div>
        </div>
      `;
    }

    // Default themed banner using active month spine color
    const bannerColor = safeCssColor(banner.color || monthMeta.accent || monthMeta.color);
    return `
      <div class="section-banner banner-themed" style="--banner-color: ${esc(bannerColor)}">
        <div class="banner-note-card">
          <span class="note-tape" aria-hidden="true"></span>
          ${eyebrow ? `<span class="note-eyebrow">${esc(eyebrow)}</span>` : ''}
          <h2 class="note-title">${esc(title)}</h2>
          ${subtitle ? `<p class="note-sub">${esc(subtitle)}</p>` : ''}
        </div>
      </div>
    `;
  }

  /* ================= BLOCK RENDERERS ================= */

  function renderIntro(block) {
    const paragraphs = (block.paragraphs || [])
      .map((p) => `<p>${formatRichText(p)}</p>`)
      .join('');
    return `
      <article class="content-card intro-card" data-searchable="true" data-search="${buildSearchAttr([block.title, ...(block.paragraphs || []), block.highlight])}">
        ${block.eyebrow ? `<p class="card-eyebrow">${esc(block.eyebrow)}</p>` : ''}
        ${block.title ? `<h3 class="intro-title">${esc(block.title)}</h3>` : ''}
        <div class="prose">${paragraphs}</div>
        ${block.highlight ? `<p class="intro-highlight">${formatRichText(block.highlight)}</p>` : ''}
      </article>
    `;
  }

  function renderQaCards(block) {
    const cards = (block.items || [])
      .map((item) => {
        const qaHtml = (item.qa || [])
          .map(
            (pair) => `
            <div class="qa-pair">
              <p class="qa-question">${formatRichText(pair.q)}</p>
              <p class="qa-answer">${formatRichText(pair.a)}</p>
            </div>
          `
          )
          .join('');
        const searchText = buildSearchAttr([
          item.student,
          item.grade,
          ...(item.qa || []).flatMap((x) => [x.q, x.a]),
        ]);
        return `
          <article class="content-card student-qa-card" data-searchable="true" data-search="${searchText}">
            <div class="qa-card-body">${qaHtml}</div>
            ${renderSignature(item.student, item.grade)}
          </article>
        `;
      })
      .join('');

    return `<div class="qa-cards-stack">${cards}</div>`;
  }

  function renderInterview(block) {
    const introHtml = (block.intro || [])
      .map((p) => `<p>${formatRichText(p)}</p>`)
      .join('');

    const turnsHtml = (block.turns || [])
      .map((turn) => {
        const roleClass = turn.isHost ? 'turn-host' : 'turn-guest';
        const imgHtml = turn.image
          ? `<div class="interview-float-media ${turn.imagePosition === 'right' ? 'float-right' : 'float-left'}">
               ${renderZoomImage(turn.image, turn.imageCaption || block.title || 'Röportaj fotoğrafı', turn.imageCaption || '')}
             </div>`
          : '';
        const textParas = String(turn.text || '')
          .split(/\n\n+/)
          .map((p, idx) =>
            idx === 0
              ? `<p><span class="speaker-tag ${roleClass}">${esc(turn.speaker)}:</span> ${formatRichText(p)}</p>`
              : `<p>${formatRichText(p)}</p>`
          )
          .join('');
        return `<div class="interview-turn clearfix">${imgHtml}${textParas}</div>`;
      })
      .join('');

    const metaParts = [];
    if (block.interviewers) metaParts.push(`<span><strong>Söyleşiyi Yapan:</strong> ${esc(block.interviewers)}</span>`);
    if (block.interviewee) metaParts.push(`<span><strong>Konuk:</strong> ${esc(block.interviewee)}</span>`);

    const searchText = buildSearchAttr([
      block.title,
      block.interviewers,
      block.interviewee,
      ...(block.intro || []),
      ...(block.turns || []).map((t) => `${t.speaker} ${t.text}`),
    ]);

    return `
      <article class="content-card interview-card" data-searchable="true" data-search="${searchText}">
        ${block.title ? `<h3 class="editorial-title">${esc(block.title)}</h3>` : ''}
        ${metaParts.length ? `<div class="interview-meta-bar">${metaParts.join('')}</div>` : ''}
        ${introHtml ? `<div class="prose interview-intro">${introHtml}</div>` : ''}
        <div class="interview-dialogue prose">${turnsHtml}</div>
        ${block.closing ? `<p class="interview-closing">${formatRichText(block.closing)}</p>` : ''}
        ${renderSignature(block.interviewers || block.student, block.grade)}
      </article>
    `;
  }

  function renderAuthorSpotlight(block) {
    const sectionsHtml = (block.sections || [])
      .map((sec) => {
        const paras = (sec.paragraphs || []).map((p) => `<p>${formatRichText(p)}</p>`).join('');
        const bullets = sec.bullets && sec.bullets.length
          ? `<ul class="styled-list">${sec.bullets.map((b) => `<li>${formatRichText(b)}</li>`).join('')}</ul>`
          : '';
        return `
          <div class="author-subsection">
            ${sec.heading ? `<h4 class="subsection-heading">${esc(sec.heading)}</h4>` : ''}
            <div class="prose">${paras}${bullets}</div>
          </div>
        `;
      })
      .join('');

    let worksHtml = '';
    if (block.worksTable && block.worksTable.rows && block.worksTable.rows.length) {
      const ths = (block.worksTable.columns || []).map((c) => `<th>${esc(c)}</th>`).join('');
      const trs = block.worksTable.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${formatRichText(cell)}</td>`).join('')}</tr>`)
        .join('');
      worksHtml = `
        <div class="author-subsection">
          ${block.worksTable.heading ? `<h4 class="subsection-heading">${esc(block.worksTable.heading)}</h4>` : ''}
          <div class="table-wrap">
            <table class="styled-table">
              <thead><tr>${ths}</tr></thead>
              <tbody>${trs}</tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (block.worksCards && block.worksCards.length) {
      const cards = block.worksCards
        .map(
          (w) => `
          <div class="book-card">
            ${w.cover ? renderZoomImage(w.cover, w.title, '', 'book-cover-fig') : '<div class="book-cover-placeholder" aria-hidden="true"></div>'}
            <div class="book-card-info">
              <strong class="book-card-title">${esc(w.title)}</strong>
              ${w.description ? `<p class="book-card-desc">${formatRichText(w.description)}</p>` : ''}
            </div>
          </div>
        `
        )
        .join('');
      worksHtml += `
        <div class="author-subsection">
          ${block.worksHeading ? `<h4 class="subsection-heading">${esc(block.worksHeading)}</h4>` : ''}
          <div class="books-list">${cards}</div>
        </div>
      `;
    }

    const searchText = buildSearchAttr([
      block.title,
      block.name,
      block.lead,
      block.quote,
      block.student,
      block.grade,
      ...(block.sections || []).flatMap((s) => [s.heading, ...(s.paragraphs || []), ...(s.bullets || [])]),
      ...(block.worksCards || []).map((w) => `${w.title} ${w.description}`),
    ]);

    return `
      <article class="content-card author-card" data-searchable="true" data-search="${searchText}">
        ${block.title ? `<h3 class="editorial-title centered">${esc(block.title)}</h3>` : ''}
        <div class="author-hero-row ${block.portrait ? 'has-portrait' : 'no-portrait'}">
          ${block.portrait ? renderZoomImage(block.portrait, block.name, block.portraitCaption || '', 'author-portrait-fig') : ''}
          <div class="author-hero-copy">
            <h4 class="author-name">${esc(block.name)}${block.years ? ` <span class="author-years">(${esc(block.years)})</span>` : ''}</h4>
            ${block.quote ? `<blockquote class="author-quote">“${esc(block.quote)}”${block.quoteAuthor ? `<cite>— ${esc(block.quoteAuthor)}</cite>` : ''}</blockquote>` : ''}
            ${block.lead ? `<p class="author-lead">${formatRichText(block.lead)}</p>` : ''}
          </div>
        </div>
        ${sectionsHtml}
        ${worksHtml}
        ${renderSignature(block.student, block.grade)}
      </article>
    `;
  }

  function renderQaArticle(block) {
    const introHtml = (block.intro || []).map((p) => `<p>${formatRichText(p)}</p>`).join('');
    const itemsHtml = (block.items || [])
      .map(
        (item) => `
        <div class="numbered-qa-item">
          <div class="nqa-num" aria-hidden="true">${esc(item.number)}</div>
          <div class="nqa-body">
            <h4 class="nqa-question">${esc(item.question)}</h4>
            <p class="nqa-answer">
              ${item.speaker ? `<span class="speaker-tag turn-guest">${esc(item.speaker)}:</span> ` : ''}
              ${formatRichText(item.answer)}
            </p>
          </div>
        </div>
      `
      )
      .join('');

    const searchText = buildSearchAttr([
      block.title,
      block.student,
      block.grade,
      ...(block.intro || []),
      ...(block.items || []).map((i) => `${i.question} ${i.answer}`),
    ]);

    return `
      <article class="content-card qa-article-card" data-searchable="true" data-search="${searchText}">
        ${block.title ? `<h3 class="editorial-title">${esc(block.title)}</h3>` : ''}
        ${introHtml ? `<div class="prose intro-lead-wrap">${introHtml}</div>` : ''}
        <div class="numbered-qa-list">${itemsHtml}</div>
        ${renderSignature(block.student, block.grade)}
      </article>
    `;
  }

  function renderResearchInnerBlock(rb) {
    if (rb.type === 'heading') {
      return `<h4 class="subsection-heading">${esc(rb.text)}</h4>`;
    }
    if (rb.type === 'subheading') {
      return `<h5 class="research-subheading">${esc(rb.text)}</h5>`;
    }
    if (rb.type === 'text') {
      const paras = Array.isArray(rb.paragraphs) ? rb.paragraphs : [rb.text];
      return `<div class="prose">${paras.filter(Boolean).map((p) => `<p>${formatRichText(p)}</p>`).join('')}</div>`;
    }
    if (rb.type === 'bullets') {
      const cls = rb.ordered ? 'ol' : 'ul';
      const listCls = rb.ordered ? 'styled-ol' : 'styled-list';
      return `<${cls} class="${listCls}">${(rb.items || []).map((it) => `<li>${formatRichText(it)}</li>`).join('')}</${cls}>`;
    }
    if (rb.type === 'place') {
      const imgs = (rb.images || []).filter(Boolean);
      const galleryClass = imgs.length === 1 ? 'single' : imgs.length >= 3 ? 'multi' : 'pair';
      const imgsHtml = imgs.length
        ? `<div class="inline-gallery ${galleryClass}">${imgs.map((img) => {
            const src = typeof img === 'string' ? img : img.src;
            const cap = typeof img === 'string' ? '' : img.caption || '';
            return renderZoomImage(src, rb.title || 'Araştırma görseli', cap);
          }).join('')}</div>`
        : '';
      const paras = (rb.paragraphs || []).map((p) => `<p>${formatRichText(p)}</p>`).join('');
      return `
        <div class="research-place">
          ${rb.title ? `<h5 class="place-title">${esc(rb.title)}</h5>` : ''}
          ${rb.meta ? `<p class="place-meta">${formatRichText(rb.meta)}</p>` : ''}
          ${paras ? `<div class="prose">${paras}</div>` : ''}
          ${rb.why ? `<p class="place-why"><strong>Neden ilginç?</strong> ${formatRichText(rb.why)}</p>` : ''}
          ${imgsHtml}
        </div>
      `;
    }
    if (rb.type === 'profile_card') {
      return `
        <div class="profile-card">
          ${rb.image ? renderZoomImage(rb.image, rb.name, '', 'profile-photo-fig') : ''}
          <div class="profile-card-body">
            <h5 class="profile-name">${esc(rb.name)}</h5>
            ${rb.role ? `<p class="profile-role">${esc(rb.role)}</p>` : ''}
            ${rb.text ? `<p class="profile-text">${formatRichText(rb.text)}</p>` : ''}
          </div>
        </div>
      `;
    }
    if (rb.type === 'gallery') {
      const imgs = (rb.images || []).map((img) => {
        const src = typeof img === 'string' ? img : img.src;
        const cap = typeof img === 'string' ? '' : img.caption || '';
        return renderZoomImage(src, cap || rb.caption || 'Görsel', cap);
      }).join('');
      return `<div class="inline-gallery ${rb.columns === 1 ? 'single' : 'pair'}">${imgs}</div>`;
    }
    if (rb.type === 'poster') {
      return renderZoomImage(rb.src, rb.caption || 'Poster', rb.caption || '', 'poster-figure');
    }
    return '';
  }

  function renderResearchCollection(block) {
    const entriesHtml = (block.entries || [])
      .map((entry) => {
        const innerHtml = (entry.blocks || []).map(renderResearchInnerBlock).join('');
        const textSnippets = (entry.blocks || []).flatMap((rb) => [
          rb.text,
          rb.title,
          rb.name,
          rb.role,
          rb.why,
          ...(rb.paragraphs || []),
          ...(rb.items || []),
        ]);
        const searchText = buildSearchAttr([entry.title, entry.student, entry.grade, ...textSnippets]);
        return `
          <article class="content-card research-entry-card" data-searchable="true" data-search="${searchText}">
            <div class="research-entry-header">
              ${entry.title ? `<h3 class="research-entry-title">${esc(entry.title)}</h3>` : '<span></span>'}
              ${entry.student ? `<span class="author-pill">${esc([entry.student, entry.grade].filter(Boolean).join(' • '))}</span>` : ''}
            </div>
            <div class="research-entry-body">${innerHtml}</div>
            ${renderSignature(entry.student, entry.grade)}
          </article>
        `;
      })
      .join('');

    return `<div class="research-collection">${entriesHtml}</div>`;
  }

  function renderPoemGrid(block) {
    const poemsHtml = (block.poems || [])
      .map((poem) => {
        const stanzasHtml = (poem.stanzas || [])
          .map(
            (stanza) =>
              `<p class="poem-stanza">${stanza.map((line) => esc(line)).join('<br />')}</p>`
          )
          .join('');
        const flatText = (poem.stanzas || []).flat().join(' ');
        const searchText = buildSearchAttr([poem.title, poem.student, poem.grade, flatText]);
        return `
          <article class="poem-card" data-searchable="true" data-search="${searchText}">
            <h3 class="poem-title">${esc(poem.title)}</h3>
            <div class="poem-body">${stanzasHtml}</div>
            ${renderSignature(poem.student, poem.grade)}
          </article>
        `;
      })
      .join('');

    return `<div class="poem-grid">${poemsHtml}</div>`;
  }

  function renderLetterCollection(block) {
    const lettersHtml = (block.letters || [])
      .map((letter) => {
        const parasHtml = (letter.paragraphs || [])
          .map((p) => `<p>${formatRichText(p)}</p>`)
          .join('');
        const searchText = buildSearchAttr([
          letter.badge,
          letter.salutation,
          ...(letter.paragraphs || []),
          letter.student,
          letter.grade,
        ]);
        return `
          <article class="content-card letter-card ${letter.badge ? 'is-awarded' : ''}" data-searchable="true" data-search="${searchText}">
            ${letter.badge ? `<div class="award-badge"><span class="award-icon" aria-hidden="true">★</span> ${esc(letter.badge)}</div>` : ''}
            ${letter.salutation ? `<p class="letter-salutation">${esc(letter.salutation)}</p>` : ''}
            <div class="letter-body prose">${parasHtml}</div>
            ${letter.closing ? `<p class="letter-closing">${formatRichText(letter.closing)}</p>` : ''}
            ${renderSignature(letter.student, letter.grade, letter.school, letter.number ? `No: ${letter.number}` : '')}
          </article>
        `;
      })
      .join('');

    return `<div class="letters-stack">${lettersHtml}</div>`;
  }

  function renderFilmReview(block) {
    const introHtml = (block.intro || []).map((p) => `<p>${formatRichText(p)}</p>`).join('');

    const postersHtml = (block.posters || []).length
      ? `<div class="film-posters ${block.posters.length === 1 ? 'single' : 'stack'}">
          ${block.posters.map((p) => renderZoomImage(p.src, p.caption || block.title, p.caption || '', p.fullWidth ? 'poster-wide' : 'poster-vertical')).join('')}
        </div>`
      : '';

    const metaHtml = (block.metadata || []).length
      ? `<div class="film-meta-grid">
          ${block.metadata.map((m) => `<div class="film-meta-item"><span class="film-meta-label">${esc(m.label)}</span><span class="film-meta-value">${esc(m.value)}</span></div>`).join('')}
        </div>`
      : '';

    const colsHtml = (block.columns || []).length
      ? `<div class="film-columns">
          ${block.columns.map((c) => `
            <div class="film-col">
              <h4 class="film-col-heading">${esc(c.heading)}</h4>
              ${(c.paragraphs || []).map((p) => `<p>${formatRichText(p)}</p>`).join('')}
              ${(c.bullets || []).length ? `<ul class="styled-list">${c.bullets.map((b) => `<li>${formatRichText(b)}</li>`).join('')}</ul>` : ''}
            </div>
          `).join('')}
        </div>`
      : '';

    const stillsHtml = (block.stills || []).length
      ? `<div class="film-stills-grid">
          ${block.stills.map((s) => renderZoomImage(s.src, s.caption || block.title, s.caption || '')).join('')}
        </div>`
      : '';

    const goldenHtml = block.goldenMessage
      ? `<div class="film-golden-box">
          ${block.goldenMessage.heading ? `<span class="golden-label">${esc(block.goldenMessage.heading)}</span>` : ''}
          ${block.goldenMessage.quote ? `<blockquote class="golden-quote">“${esc(block.goldenMessage.quote)}”</blockquote>` : ''}
          ${block.goldenMessage.body ? `<p class="golden-body">${formatRichText(block.goldenMessage.body)}</p>` : ''}
        </div>`
      : '';

    const searchText = buildSearchAttr([
      block.title,
      block.subtitle,
      ...(block.intro || []),
      ...(block.metadata || []).map((m) => `${m.label} ${m.value}`),
      ...(block.columns || []).flatMap((c) => [c.heading, ...(c.paragraphs || []), ...(c.bullets || [])]),
      block.goldenMessage?.quote,
      block.goldenMessage?.body,
      block.student,
      block.grade,
    ]);

    return `
      <article class="content-card film-card" data-searchable="true" data-search="${searchText}">
        ${block.title ? `<h3 class="editorial-title">${esc(block.title)}</h3>` : ''}
        ${block.subtitle ? `<p class="film-subtitle">${esc(block.subtitle)}</p>` : ''}
        ${introHtml ? `<div class="prose intro-lead-wrap">${introHtml}</div>` : ''}
        ${postersHtml}
        ${metaHtml || colsHtml || stillsHtml || goldenHtml ? `<div class="film-analysis-panel">${block.analysisTitle ? `<div class="film-analysis-header"><span>${esc(block.analysisTitle)}</span>${block.analysisSubtitle ? `<small>${esc(block.analysisSubtitle)}</small>` : ''}</div>` : ''}${metaHtml}${colsHtml}${stillsHtml}${goldenHtml}</div>` : ''}
        ${renderSignature(block.student, block.grade)}
      </article>
    `;
  }

  function renderVisualCards(block) {
    const cardsHtml = (block.items || [])
      .map((item) => {
        const alt = item.caption || [item.student, item.grade].filter(Boolean).join(' — ') || 'Öğrenci çalışması';
        const searchText = buildSearchAttr([item.title, item.student, item.grade, item.caption]);
        return `
          <article class="content-card visual-work-card" data-searchable="true" data-search="${searchText}">
            ${item.title ? `<h3 class="visual-work-title">${esc(item.title)}</h3>` : ''}
            ${renderZoomImage(item.src, alt, item.caption || '', 'visual-work-fig')}
            ${renderSignature(item.student, item.grade, item.school)}
          </article>
        `;
      })
      .join('');
    return `<div class="visual-cards-grid">${cardsHtml}</div>`;
  }

  function renderGallery(block) {
    const items = (block.items || [])
      .map((item) => renderZoomImage(item.src, item.caption || block.title || 'Galeri', item.caption || ''))
      .join('');
    const searchText = buildSearchAttr([
      block.title,
      block.description,
      block.student,
      block.grade,
      ...(block.items || []).map((i) => i.caption),
    ]);
    return `
      <article class="content-card gallery-card" data-searchable="true" data-search="${searchText}">
        ${block.title ? `<h3 class="editorial-title">${esc(block.title)}</h3>` : ''}
        ${block.description ? `<p class="prose">${formatRichText(block.description)}</p>` : ''}
        <div class="inline-gallery multi">${items}</div>
        ${renderSignature(block.student, block.grade)}
      </article>
    `;
  }

  function renderRichArticle(block) {
    const bodyHtml = (block.body || []).map(renderResearchInnerBlock).join('');
    const linksHtml = (block.links || []).length
      ? `<div class="resource-links">${block.links.map((l) => `<a href="${esc(safeExternalUrl(l.url))}" target="_blank" rel="noopener noreferrer nofollow" class="resource-link">${esc(l.label)} ↗</a>`).join('')}</div>`
      : '';
    const searchText = buildSearchAttr([
      block.title,
      block.student,
      block.grade,
      ...(block.body || []).flatMap((b) => [b.text, b.title, ...(b.paragraphs || []), ...(b.items || [])]),
    ]);
    return `
      <article class="content-card rich-article-card" data-searchable="true" data-search="${searchText}">
        ${block.title ? `<h3 class="editorial-title">${esc(block.title)}</h3>` : ''}
        ${bodyHtml}
        ${linksHtml}
        ${renderSignature(block.student, block.grade)}
      </article>
    `;
  }

  const RENDERERS = {
    intro: renderIntro,
    qa_cards: renderQaCards,
    interview: renderInterview,
    author_spotlight: renderAuthorSpotlight,
    qa_article: renderQaArticle,
    research_collection: renderResearchCollection,
    poem_grid: renderPoemGrid,
    letter_collection: renderLetterCollection,
    film_review: renderFilmReview,
    visual_cards: renderVisualCards,
    gallery: renderGallery,
    rich_article: renderRichArticle,
  };

  function countSectionEntries(section) {
    let count = 0;
    for (const blk of section.blocks || []) {
      if (blk.type === 'qa_cards') count += (blk.items || []).length;
      else if (blk.type === 'interview') count += 1;
      else if (blk.type === 'author_spotlight') count += 1;
      else if (blk.type === 'qa_article') count += 1;
      else if (blk.type === 'research_collection') count += (blk.entries || []).length;
      else if (blk.type === 'poem_grid') count += (blk.poems || []).length;
      else if (blk.type === 'letter_collection') count += (blk.letters || []).length;
      else if (blk.type === 'film_review') count += 1;
      else if (blk.type === 'visual_cards') count += (blk.items || []).length;
      else if (blk.type === 'gallery') count += (blk.items || []).length;
      else if (blk.type === 'rich_article') count += 1;
    }
    return count;
  }

  function renderSection(section, monthMeta) {
    const blocksHtml = (section.blocks || [])
      .map((blk) => {
        const fn = RENDERERS[blk.type];
        return fn ? fn(blk, monthMeta) : '';
      })
      .join('');

    return `
      <section class="blog-section" id="sec-${esc(section.id)}" data-section-id="${esc(section.id)}">
        ${renderBanner(section, monthMeta)}
        <div class="container section-body">
          ${!section.banner && section.title ? `<h2 class="plain-section-title">${esc(section.title)}</h2>` : ''}
          ${blocksHtml}
        </div>
      </section>
    `;
  }

  global.BlogRenderers = {
    esc,
    safeAssetPath,
    safeExternalUrl,
    safeCssColor,
    renderSection,
    countSectionEntries,
  };
})(window);
