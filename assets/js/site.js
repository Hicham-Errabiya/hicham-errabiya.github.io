(() => {
  const form=document.querySelector('#contact-form');
  if(form){form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form),name=String(data.get('name')).trim(),email=String(data.get('email')).trim(),subject=String(data.get('subject')).trim(),message=String(data.get('message')).trim();if(!name||!email||!subject||!message)return;const body=`Name: ${name}\nEmail: ${email}\n\n${message}`;const status=document.querySelector('#contact-status');status.textContent=window.portfolioExtraTranslations?.[document.documentElement.lang]?.formReady||'Your email app should open with the message prepared.';window.location.href=`mailto:er.rabiyahicham@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`})}
  const sections=[...document.querySelectorAll('main > .section, main > section')];
  if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.08});
  sections.forEach(section=>{section.classList.add('reveal-section');observer.observe(section)});
})();
