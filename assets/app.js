import 'unpoly'
import Alpine from 'alpinejs'
import mediumZoom from 'medium-zoom'
import { PagefindUI } from '@pagefind/default-ui'
import { tabs } from 'edge-uikit/tabs'
import Persist from '@alpinejs/persist'
import collapse from '@alpinejs/collapse'

import {
  initZoomComponent,
  initBaseComponents,
} from '@dimerapp/docs-theme/scripts'

import.meta.glob(['../content/**/*.png', '../content/**/*.jpeg', '../content/**/*.jpg'])

/**
 * Replaces Algolia DocSearch (which needs an external index/account) with an
 * offline Pagefind search modal. The docs theme renders the search button
 * inside `#docsearch`; this Alpine `search` component takes it over and opens
 * a Pagefind modal whose index is pre-built into `public/pagefind`.
 */
function initPagefindSearch() {
  return function (Alpine) {
    Alpine.data('search', function () {
      return {
        modal: null,
        init() {
          const self = this

          let modal = document.querySelector('.pagefind-modal')
          if (!modal) {
            modal = document.createElement('div')
            modal.className = 'pagefind-modal'
            modal.innerHTML =
              '<div class="pagefind-modal-backdrop"></div>' +
              '<div class="pagefind-modal-panel">' +
              '<div class="pagefind-modal-header"><span>搜索文档</span>' +
              '<button type="button" class="pagefind-modal-close" aria-label="关闭">×</button></div>' +
              '<div id="pagefind-ui"></div>' +
              '</div>'
            document.body.appendChild(modal)

            this.ui = new PagefindUI({
              element: '#pagefind-ui',
              showSubResults: true,
              showImages: false,
            })

            modal
              .querySelector('.pagefind-modal-backdrop')
              .addEventListener('click', () => self.closeModal())
            modal
              .querySelector('.pagefind-modal-close')
              .addEventListener('click', () => self.closeModal())
          }
          this.modal = modal

          const btn = this.$el.querySelector('.DocSearch-Button')
          if (btn) {
            const placeholder = btn.querySelector('.DocSearch-Button-Placeholder')
            if (placeholder) placeholder.textContent = '搜索'
            btn.addEventListener('click', () => self.openModal())
          }

          if (!window.__pagefindKeyHandler) {
            window.__pagefindKeyHandler = true
            document.addEventListener('keydown', (e) => {
              if (e.key === 'Escape') {
                document.querySelector('.pagefind-modal')?.classList.remove('active')
              }
              if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault()
                document.querySelector('.pagefind-modal')?.classList.add('active')
              }
            })
          }
        },
        openModal() {
          this.modal.classList.add('active')
          const input = this.modal.querySelector('#pagefind-ui input')
          if (input) setTimeout(() => input.focus(), 50)
        },
        closeModal() {
          this.modal.classList.remove('active')
        },
      }
    })
  }
}

Alpine.plugin(tabs)
Alpine.plugin(Persist)
Alpine.plugin(collapse)
Alpine.plugin(initBaseComponents)
Alpine.plugin(initPagefindSearch())
Alpine.plugin(initZoomComponent(mediumZoom))
Alpine.start()

up.on('up:fragment:offline', function (event) {
  window.location.reload()
})
