// MOLEKÜL testleri: bileşenler veriyi PROPS ile alıyor, olayları EMIT ile yukarı gönderiyor mu?
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ProductCard from '@/components/molecules/ProductCard.vue'
import SearchBar from '@/components/molecules/SearchBar.vue'

// RouterLink yerine basit bir <a> kullan (testte router yok)
const stubs = { RouterLink: { props: ['to'], template: '<a><slot /></a>' } }
const product = { id: 1, title: 'Kürk Mantolu Madonna', author: 'Sabahattin Ali', publisher: 'YKY', price: 90, oldPrice: 120, format: 'İnce Kapak', image: '' }

describe('ProductCard (molekül)', () => {
  it('ürün bilgisini props ile alıp gösterir', () => {
    const w = mount(ProductCard, { props: { product }, global: { stubs } })
    expect(w.text()).toContain('Kürk Mantolu Madonna')
    expect(w.text()).toContain('Sabahattin Ali')
  })

  it('sepete ekle butonu ürünü "add-to-cart" olayıyla yukarı gönderir (store\'a dokunmaz)', async () => {
    const w = mount(ProductCard, { props: { product }, global: { stubs } })
    await w.find('.card__add').trigger('click')
    expect(w.emitted('add-to-cart')[0][0]).toEqual(product)
  })
})

describe('SearchBar (molekül)', () => {
  it('yazılan kelimeyi "type" olayıyla bildirir', async () => {
    const w = mount(SearchBar, { global: { stubs } })
    await w.find('input').setValue('sabah')
    expect(w.emitted('type').at(-1)).toEqual(['sabah'])
  })

  it('form gönderilince "search" olayı gönderir', async () => {
    const w = mount(SearchBar, { global: { stubs } })
    await w.find('input').setValue('roman')
    await w.find('form').trigger('submit')
    expect(w.emitted('search')[0]).toEqual(['roman'])
  })

  it('önerileri props ile alır ve odaklanınca listeler', async () => {
    const w = mount(SearchBar, { props: { suggestions: [{ id: 5, title: 'Kuyucaklı Yusuf', author: 'Sabahattin Ali' }] }, global: { stubs } })
    await w.find('input').setValue('sabah')
    await w.find('input').trigger('focus')
    expect(w.text()).toContain('Kuyucaklı Yusuf')
  })
})
