import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import './Carousel.css'

type CarouselProps = { title: string; items: ReactNode[]; featured?: boolean; id?: string; emptyMessage: string }

export function Carousel({ title, items, featured = false, id, emptyMessage }: CarouselProps) {
  const headingId = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isAtEnd, setIsAtEnd] = useState(false)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const observer = new ResizeObserver(() => setIsAtEnd(track.scrollLeft >= track.scrollWidth - track.clientWidth - 2))
    observer.observe(track)
    return () => observer.disconnect()
  }, [items.length])

  function showSlide(index: number) {
    const track = trackRef.current
    const slide = track?.children[index] as HTMLElement | undefined
    if (track && slide) track.scrollTo({ left: slide.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <section id={id} className={`carousel ${featured ? 'carousel--featured' : ''}`} aria-labelledby={headingId} aria-roledescription="carrusel">
    <div className="carousel__heading"><h2 id={headingId}>{title}</h2>
      {!featured && items.length > 1 && <div className="carousel__controls"><button type="button" onClick={() => showSlide(Math.max(0, activeIndex - 1))} disabled={activeIndex === 0} aria-label={`Anterior en ${title}`}>Anterior</button><button type="button" onClick={() => showSlide(Math.min(items.length - 1, activeIndex + 1))} disabled={isAtEnd} aria-label={`Siguiente en ${title}`}>Siguiente</button></div>}
    </div>
    {items.length === 0 ? <p className="carousel__empty">{emptyMessage}</p> : <>
      <div className="carousel__track" ref={trackRef} tabIndex={0} aria-label={title} onScroll={() => {
        const track = trackRef.current
        if (!track) return
        const slides = Array.from(track.children) as HTMLElement[]
        const closest = slides.reduce((best, slide, index) => Math.abs(slide.offsetLeft - track.scrollLeft) < Math.abs(slides[best].offsetLeft - track.scrollLeft) ? index : best, 0)
        setActiveIndex(closest)
        setIsAtEnd(track.scrollLeft >= track.scrollWidth - track.clientWidth - 2)
      }}>{items.map((item, index) => <div className="carousel__slide" key={index} role="group" aria-roledescription="diapositiva" aria-label={`${index + 1} de ${items.length}`}>{item}</div>)}</div>
      {featured && items.length > 1 && <div className="carousel__pagination">{items.map((_, index) => <button key={index} type="button" aria-label={`Mostrar sesión ${index + 1}`} aria-current={activeIndex === index ? 'true' : undefined} onClick={() => showSlide(index)}><span /></button>)}</div>}
    </>}
  </section>
}
