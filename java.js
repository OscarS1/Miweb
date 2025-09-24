(function(){
  document.addEventListener('DOMContentLoaded', function(){
    try {
      // 1) scroll suave para anchors válidos
      var navLinks = document.querySelectorAll('nav a[href]');
      for (var i = 0; i < navLinks.length; i++) {
        (function(link){
          var href = link.getAttribute('href');
          if (!href) return;
          if (href.charAt(0) === '#' && href.length > 1) {
            var id = href.slice(1);
            var target = document.getElementById(id);
            if (!target) return;
            link.addEventListener('click', function(e){
              e.preventDefault();
              try {
                if ('scrollBehavior' in document.documentElement.style) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  target.scrollIntoView(true);
                }
              } catch (ex) {
                target.scrollIntoView(true);
              }
              try { history.replaceState(null, '', '#' + id); } catch(ignore) {}
            });
          }
        })(navLinks[i]);
      }

      // 2) resaltar enlace activo (IntersectionObserver o fallback)
      var sections = document.querySelectorAll('main section[id]');
      function addClass(el, cls){
        if (!el) return;
        if (el.classList) el.classList.add(cls);
        else if ((' ' + el.className + ' ').indexOf(' ' + cls + ' ') < 0) el.className = (el.className + ' ' + cls).trim();
      }
      function removeClass(el, cls){
        if (!el) return;
        if (el.classList) el.classList.remove(cls);
        else el.className = el.className.replace(new RegExp('(^|\\s)'+cls+'(\\s|$)','g'), ' ').trim();
      }
      function setActive(id){
        for (var j = 0; j < navLinks.length; j++) {
          var l = navLinks[j];
          if (l.getAttribute('href') === '#' + id) addClass(l, 'activo');
          else removeClass(l, 'activo');
        }
      }

      if ('IntersectionObserver' in window && sections.length) {
        var io = new IntersectionObserver(function(entries){
          entries.forEach(function(entry){
            if (entry.isIntersecting) setActive(entry.target.id);
          });
        }, { threshold: 0.45 });
        for (var s = 0; s < sections.length; s++) io.observe(sections[s]);
      } else {
        var onScroll = function(){
          var scrollMiddle = window.pageYOffset + window.innerHeight / 3;
          var current = sections[0];
          for (var k = 0; k < sections.length; k++) {
            if (sections[k].offsetTop <= scrollMiddle) current = sections[k];
          }
          if (current) setActive(current.id);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      }

      // 3) animación para <details>
      var details = document.querySelectorAll('details');
      for (var d = 0; d < details.length; d++) {
        (function(det){
          var summary = det.querySelector('summary');
          if (!summary) return;
          // envolver contenido no-summary
          var wrapper = document.createElement('div');
          wrapper.className = 'details-body';
          var nodes = [];
          for (var n = 0; n < det.children.length; n++) {
            if (det.children[n] !== summary) nodes.push(det.children[n]);
          }
          for (var p = 0; p < nodes.length; p++) wrapper.appendChild(nodes[p]);
          det.appendChild(wrapper);

          wrapper.style.overflow = 'hidden';
          wrapper.style.transition = 'max-height 0.35s ease';
          wrapper.style.maxHeight = det.open ? 'none' : '0px';

          summary.addEventListener('click', function(){
            var raf = window.requestAnimationFrame || function(fn){ return setTimeout(fn,0); };
            raf(function(){
              if (det.open) {
                wrapper.style.maxHeight = wrapper.scrollHeight + 'px';
                var onEnd = function(){
                  wrapper.style.maxHeight = 'none';
                  wrapper.removeEventListener('transitionend', onEnd);
                };
                wrapper.addEventListener('transitionend', onEnd);
              } else {
                if (getComputedStyle(wrapper).maxHeight === 'none') {
                  wrapper.style.maxHeight = wrapper.scrollHeight + 'px';
                  wrapper.offsetHeight; // force reflow
                }
                raf(function(){ wrapper.style.maxHeight = '0px'; });
              }
            });
          });

          if (det.open) wrapper.style.maxHeight = 'none';
        })(details[d]);
      }

      // 4) botón subir arriba (creación segura)
      if (!document.getElementById('btnTop')) {
        var btn = document.createElement('button');
        btn.id = 'btnTop';
        btn.setAttribute('aria-label', 'Subir arriba');
        btn.textContent = '⬆';
        btn.style.position = 'fixed';
        btn.style.bottom = '25px';
        btn.style.right = '25px';
        btn.style.padding = '10px 12px';
        btn.style.borderRadius = '50%';
        btn.style.border = 'none';
        btn.style.background = '#004080';
        btn.style.color = '#fff';
        btn.style.cursor = 'pointer';
        btn.style.boxShadow = '0 4px 10px rgba(0,0,0,0.3)';
        btn.style.display = 'none';
        btn.style.zIndex = '9999';
        document.body.appendChild(btn);

        window.addEventListener('scroll', function(){ btn.style.display = (window.pageYOffset > 300) ? 'block' : 'none'; }, { passive: true });

        btn.addEventListener('click', function(){
          try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
          catch (err) { window.scrollTo(0,0); }
        });
      }

    } catch (err) {
      console.error('Error en script principal:', err);
    }
  });
})();
