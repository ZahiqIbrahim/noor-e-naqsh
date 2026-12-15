import React from 'react'
import { itemId, servicePath, services } from './services'

function QuoteBrief() {
  function downloadBrief(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const brief = [
      'Noor-e-Naqsh project brief',
      ...Array.from(fields, ([label, value]) => `${label}: ${value.trim()}`),
    ].join('\n\n')
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'noor-e-naqsh-project-brief.txt'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <form className="quote-form" onSubmit={downloadBrief}>
      <label>Name<input name="Name" autoComplete="name" required /></label>
      <label>Email<input name="Email" type="email" autoComplete="email" required /></label>
      <div className="quote-field">
        <label htmlFor="quote-service">Service</label>
        <select id="quote-service" name="Service" required defaultValue="">
          <option value="" disabled>Choose a service</option>
          {services.map(service => <option key={service.id}>{service.title}</option>)}
          <option>Multiple services</option>
        </select>
      </div>
      <label className="brief-details">Project details<textarea name="Project details" rows="5" required /></label>
      <button className="quote-link" type="submit">Download project brief</button>
    </form>
  )
}

export default function SitePage({ path }) {
  const service = services.find(item => path === servicePath(item) || path.startsWith(servicePath(item) + '/'))
  let title
  let intro
  let content

  if (service) {
    title = service.title
    intro = service.intro
    content = (
      <>
        <div className="service-details">
          {service.items.map(([name, description]) => (
            <section key={name} id={itemId(name)} tabIndex={-1}>
              <h2>{name}</h2>
              <p>{description}</p>
            </section>
          ))}
        </div>
        <div className="page-actions">
          <a className="quote-link" href="#/quote">Get a Quote</a>
          <a href="#/services">View all services →</a>
        </div>
      </>
    )
  } else if (path === '/services') {
    title = 'Services'
    intro = 'Creative marketing. Intelligent technology.'
    content = <div className="service-details">{services.map(item => (
      <section key={item.id}>
        <h2><a href={`#${servicePath(item)}`}>{item.title} →</a></h2>
        <p>{item.intro}</p>
      </section>
    ))}</div>
  } else if (path === '/about') {
    title = 'About Us'
    intro = 'Noor-e-Naqsh is a digital growth and technology agency. We bring together digital marketing, content production, and technology & AI to help businesses reach their audiences and build the tools they need.'
    content = <div className="page-actions"><a href="#/services">Explore our services →</a></div>
  } else if (path === '/contact') {
    title = 'Contact'
    intro = 'Have a project in mind? Outline your goals, the services you need and any timing requirements in a project brief.'
    content = <div className="page-actions"><a className="quote-link" href="#/quote">Get a Quote</a></div>
  } else if (path === '/quote') {
    title = 'Get a Quote'
    intro = 'Prepare a project brief to share with Noor-e-Naqsh. Your details are saved in the downloaded file.'
    content = <QuoteBrief />
  } else {
    title = 'Page unavailable'
    content = <div className="page-actions"><a href="#/">Back to Home →</a></div>
  }

  return (
    <main className="site-page" id="page-content" tabIndex={-1}>
      <h1>{title}</h1>
      {intro && <p className="page-intro">{intro}</p>}
      {content}
    </main>
  )
}
