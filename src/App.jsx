import { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, ZoomControl } from 'react-leaflet';
import L from 'leaflet';

const pin = new L.DivIcon({ className: 'geo-pin-wrap', html: '<span class="geo-pin"></span>', iconSize: [22, 22], iconAnchor: [11, 11] });
const places = [
  { name: 'Midyat, Türkiye', lat: 37.419, lng: 41.339, region: 'Güneydoğu Anadolu', climate: 'Yarı kurak – karasal geçiş', landform: 'Plato ve engebeli kalkerli yüzeyler', note: 'Mardin-Midyat Platosu çevresinde kalkerli kayaçlar, taş mimari ve plato yüzeyleri öne çıkar.' },
  { name: 'Mardin, Türkiye', lat: 37.313, lng: 40.735, region: 'Güneydoğu Anadolu', climate: 'Yarı kurak karasal', landform: 'Plato yamacı ve eşik alanları', note: 'Mardin, Mezopotamya Ovası’na bakan yamaç konumuyla belirgin yükselti ve bakı farklılıkları gösterir.' },
  { name: 'İstanbul, Türkiye', lat: 41.008, lng: 28.978, region: 'Marmara', climate: 'Geçiş iklimi', landform: 'Boğaz, kıyı ovaları ve plato alanları', note: 'İstanbul, Avrupa ve Asya kıtalarını ayıran boğaz çevresinde, yoğun nüfuslu bir metropol alanıdır.' },
  { name: 'Ankara, Türkiye', lat: 39.933, lng: 32.860, region: 'İç Anadolu', climate: 'Karasal', landform: 'Plato ve havza tabanları', note: 'Ankara çevresinde yaz kuraklığı ve kış soğuklarının belirgin olduğu karasal koşullar görülür.' },
  { name: 'İzmir, Türkiye', lat: 38.423, lng: 27.142, region: 'Ege', climate: 'Akdeniz', landform: 'Kıyı ovaları ve graben sistemleri', note: 'Ege kıyılarında horst-graben yapısı, kıyı ovaları ve Akdeniz iklimi özellikleri etkilidir.' },
  { name: 'Cairo, Egypt', lat: 30.044, lng: 31.236, region: 'Kuzeydoğu Afrika', climate: 'Çöl iklimi', landform: 'Nil vadisi ve delta çevresi', note: 'Yerleşme ve tarımsal faaliyetler Nil vadisi boyunca yoğunlaşır; çevrede kurak çöl alanları uzanır.' },
  { name: 'Reykjavik, Iceland', lat: 64.147, lng: -21.94, region: 'Kuzey Atlantik', climate: 'Subpolar okyanusal', landform: 'Volkanik plato ve kıyı alanları', note: 'İzlanda, levha sınırındaki konumu nedeniyle volkanizma ve jeotermal kaynaklar bakımından aktiftir.' },
  { name: 'Amazon Basin', lat: -3.465, lng: -62.215, region: 'Güney Amerika', climate: 'Ekvatoral', landform: 'Geniş alüvyal havza', note: 'Yıl boyunca yüksek sıcaklık ve yağış, geniş yağmur ormanı ekosistemlerinin gelişmesini sağlar.' }
];

function ClickHandler({ onPick }) {
  useMapEvents({ click(e) { onPick({ lat: e.latlng.lat, lng: e.latlng.lng, name: 'Seçilen konum' }); } });
  return null;
}

function findPlace(selected) {
  if (!selected) return null;
  return places.find(p => Math.abs(p.lat - selected.lat) < 0.08 && Math.abs(p.lng - selected.lng) < 0.08);
}

function makeAnalysis(selected) {
  const known = findPlace(selected);
  if (known) return known;
  const lat = selected.lat;
  let climate = 'Konuma göre değişken';
  if (Math.abs(lat) < 10) climate = 'Ekvatoral kuşak etkileri görülebilir';
  else if (Math.abs(lat) < 30) climate = 'Tropikal veya subtropikal kuşak';
  else if (Math.abs(lat) < 50) climate = 'Ilıman kuşak';
  else climate = 'Soğuk kuşak';
  return {
    name: 'Haritadan seçilen nokta', region: lat >= 0 ? 'Kuzey Yarım Küre' : 'Güney Yarım Küre', climate,
    landform: 'Kesin yer şekli bilgisi için yükselti ve jeomorfoloji verisi gerekir.',
    note: `Seçilen noktanın koordinatları ${Math.abs(lat).toFixed(3)}° ${lat >= 0 ? 'K' : 'G'} ve ${Math.abs(selected.lng).toFixed(3)}° ${selected.lng >= 0 ? 'D' : 'B'}. Bu ilk prototipte analiz, koordinat ve enlem kuşağına dayalı örnek açıklamadır; doğrulanmış yerel veri veya canlı yapay zekâ çıktısı değildir.`
  };
}

export default function App() {
  const [selected, setSelected] = useState({ lat: 37.419, lng: 41.339, name: 'Midyat, Türkiye' });
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('overview');
  const [question, setQuestion] = useState('Bu bölgenin iklimini ve yer şekillerini açıkla.');
  const [asked, setAsked] = useState(false);
  const analysis = useMemo(() => makeAnalysis(selected), [selected]);
  const filtered = places.filter(p => p.name.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')));

  function choose(place) {
    setSelected({ lat: place.lat, lng: place.lng, name: place.name });
    setQuery(''); setAsked(false);
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">G</div><div><strong>GeoAI <span>Explorer</span></strong><small>COĞRAFİ KEŞİF PLATFORMU</small></div></div>
      <div className="top-status"><span className="status-dot"/> Prototip sürüm 0.1 <span className="divider-v"/> <span className="muted">Türkçe</span></div>
    </header>
    <main className="workspace">
      <aside className="sidebar">
        <div className="section-label">KEŞİF</div>
        <div className="search-box"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Şehir veya bölge ara..." /></div>
        {query && <div className="search-results">{filtered.length ? filtered.map(p => <button key={p.name} onClick={() => choose(p)}>{p.name}<span>↗</span></button>) : <p>Eşleşen örnek konum bulunamadı.</p>}</div>}
        <div className="section-label layer-label">HARİTA KATMANLARI</div>
        <button className={`nav-item ${active === 'overview' ? 'selected' : ''}`} onClick={() => setActive('overview')}><span className="nav-icon">◈</span> Genel görünüm</button>
        <button className={`nav-item ${active === 'climate' ? 'selected' : ''}`} onClick={() => setActive('climate')}><span className="nav-icon">☼</span> İklim bilgisi</button>
        <button className={`nav-item ${active === 'relief' ? 'selected' : ''}`} onClick={() => setActive('relief')}><span className="nav-icon">⌁</span> Yer şekilleri</button>
        <div className="sidebar-bottom"><div className="mini-orb">✳</div><strong>Coğrafyayı keşfet.</strong><p>Haritadan bir nokta seçerek coğrafi incelemeye başla.</p><span className="version">GEOAI • EARLY PROTOTYPE</span></div>
      </aside>
      <section className="map-area">
        <div className="map-heading"><div><div className="eyebrow">ETKİLEŞİMLİ HARİTA</div><h1>Dünyayı keşfet</h1><p>Haritaya dokun veya arama yaparak bir konum seç.</p></div><div className="map-chip"><span className="status-dot"/> Canlı harita</div></div>
        <div className="map-frame"><MapContainer center={[selected.lat, selected.lng]} zoom={selected.name === 'Midyat, Türkiye' ? 6 : 4} zoomControl={false} scrollWheelZoom={true} key={`${selected.name}-${selected.lat.toFixed(2)}`}>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <ZoomControl position="bottomright"/><ClickHandler onPick={setSelected}/><Marker position={[selected.lat, selected.lng]} icon={pin}/>
        </MapContainer><div className="map-legend"><span><i className="legend-pin"/> Seçili konum</span><span>© OpenStreetMap</span></div></div>
        <div className="coordinates"><span>⌖ {selected.lat.toFixed(4)}°, {selected.lng.toFixed(4)}°</span><span>Konum: {selected.name}</span></div>
      </section>
      <aside className="insights">
        <div className="ai-header"><div className="ai-symbol">✳</div><div><strong>GeoAI Asistanı</strong><small>COĞRAFİ BİLGİ PANELİ</small></div><span className="beta">BETA</span></div>
        <div className="location-card"><div className="location-kicker">SEÇİLİ BÖLGE</div><h2>{analysis.name}</h2><p>{analysis.region}</p><div className="location-coord">{selected.lat.toFixed(3)}° / {selected.lng.toFixed(3)}°</div></div>
        <div className="insight-block"><div className="block-title"><span>◉</span> {active === 'climate' ? 'İklim özellikleri' : active === 'relief' ? 'Yer şekilleri' : 'Coğrafi özet'}</div>
          <div className="data-row"><span>İklim kuşağı</span><strong>{analysis.climate}</strong></div>
          <div className="data-row"><span>Yer şekilleri</span><strong>{analysis.landform}</strong></div>
          <div className="explanation">{analysis.note}</div>
        </div>
        <div className="ask-card"><div className="block-title"><span>✧</span> Coğrafya asistanına sor</div><textarea value={question} onChange={e => {setQuestion(e.target.value); setAsked(false);}} rows="3"/><button className="ask-button" onClick={() => setAsked(true)}>Soruyu hazırla <span>→</span></button>
          {asked && <div className="prototype-note">Soru kaydedildi. Canlı yapay zekâ yanıtı için sonraki geliştirme aşamasında xAI API bağlantısı eklenecek.</div>}
        </div>
        <div className="disclaimer">ⓘ Bu sürüm bir arayüz prototipidir. Coğrafi açıklamalar örnek veridir; akademik veya resmî analiz yerine geçmez.</div>
      </aside>
    </main>
    <footer><span>© 2026 GeoAI Explorer</span><span>OpenStreetMap tabanlı harita • İlk prototip</span></footer>
  </div>;
}
