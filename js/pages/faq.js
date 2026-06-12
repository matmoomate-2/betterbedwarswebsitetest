/**
 * FAQ / Knowledge Base page — fully data-driven
 */
(async function () {
  'use strict';

  await new Promise(resolve => {
    if (document.querySelector('.nav')) return resolve();
    const observer = new MutationObserver(() => {
      if (document.querySelector('.nav')) { observer.disconnect(); resolve(); }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });

  const data = await DataLoader.getFAQ();
  if (!data) {
    document.getElementById('faqArticles').innerHTML = '<div class="empty-state"><p>FAQ data unavailable.</p></div>';
    return;
  }

  const { categories, articles } = data;

  // Render category buttons
  const categoriesContainer = document.getElementById('faqCategories');
  if (categoriesContainer) {
    categoriesContainer.innerHTML = `
      <button class="faq-category-btn active" data-category="all">All</button>
      ${categories.map(c => `
        <button class="faq-category-btn" data-category="${c.id}">${c.name}</button>
      `).join('')}
    `;
  }

  // Render articles
  const articlesContainer = document.getElementById('faqArticles');
  const searchInput = document.getElementById('faqSearch');

  function getCategoryName(id) {
    const cat = categories.find(c => c.id === id);
    return cat ? cat.name : id;
  }

  function renderArticles(category = 'all', search = '') {
    const filtered = articles.filter(a => {
      const catMatch = category === 'all' || a.category === category;
      const searchMatch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.content.toLowerCase().includes(search.toLowerCase());
      return catMatch && searchMatch;
    });

    if (filtered.length === 0) {
      articlesContainer.innerHTML = '<div class="empty-state"><p>No articles match your criteria.</p></div>';
      return;
    }

    articlesContainer.innerHTML = filtered.map(a => {
      const relatedLinks = (a.relatedArticles || []).map(relId => {
        const rel = articles.find(ar => ar.id === relId);
        return rel ? `<a href="#" data-article-id="${rel.id}">${rel.title}</a>` : '';
      }).filter(Boolean).join('');

      return `
        <div class="faq-article" data-category="${a.category}" data-article-id="${a.id}">
          <button class="faq-question" onclick="window.BetterBedwars && window.BetterBedwars.toggleFAQ(this.closest('.faq-article'))">
            ${a.title}
            <span class="pill" style="flex-shrink:0;margin-left:auto;">${getCategoryName(a.category)}</span>
          </button>
          <div class="faq-answer">
            ${a.content}
            ${relatedLinks ? `
              <div class="faq-related">
                <div class="faq-related-title">Related Articles</div>
                <div class="faq-related-links">${relatedLinks}</div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    // Wire up related article links
    articlesContainer.querySelectorAll('.faq-related-links a').forEach(link => {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const id = this.dataset.articleId;
        const article = articlesContainer.querySelector(`.faq-article[data-article-id="${id}"]`);
        if (article) {
          // Close all, open target
          document.querySelectorAll('.faq-article.open').forEach(el => el.classList.remove('open'));
          article.classList.add('open');
          article.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }

  renderArticles();

  // Category filter
  document.querySelectorAll('.faq-category-btn').forEach(btn => {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.faq-category-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      renderArticles(this.dataset.category, searchInput?.value || '');
    });
  });

  // Search
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const activeBtn = document.querySelector('.faq-category-btn.active');
      renderArticles(activeBtn?.dataset?.category || 'all', this.value);
    });
  }
})();