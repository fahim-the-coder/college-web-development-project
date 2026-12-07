const $ = selector => document.querySelector(selector);
const results = $('#results');
const statusText = $('#status');
const count = $('#count');
const title = $('#sectionTitle');

const trending = [
  {name:'The Last of Us',genre:'Drama',summary:'A perilous journey through a world changed by infection.'},
  {name:'Severance',genre:'Science-Fiction',summary:'Office workers uncover a mystery behind their divided memories.'},
  {name:'Only Murders in the Building',genre:'Comedy',summary:'Three neighbours investigate a crime in their apartment building.'},
  {name:'The Bear',genre:'Drama',summary:'A chef returns home to run his family restaurant.'}
];

// Show local picks immediately; API details replace them when available.
function showFallback(){
  renderShows(trending.map(show => ({
    name:show.name,
    genres:[show.genre],
    summary:show.summary
  })));
}

async function getShow(sample){
  try{
    const url='https://api.tvmaze.com/search/shows?q='+encodeURIComponent(sample.name);
    const response=await fetch(url);
    if(!response.ok)return sample;
    const matches=await response.json();
    const exact=matches.find(item =>
      item.show.name.toLowerCase()===sample.name.toLowerCase()
    );
    return exact?exact.show:sample;
  }catch(error){
    return sample;
  }
}

async function loadTrending(){
  showFallback();
  statusText.textContent='Trending picks are ready.';
  const shows=await Promise.all(trending.map(getShow));
  renderShows(shows);
  statusText.textContent='Select a show to open its TVMaze page.';
}

async function searchShows(query){
  statusText.classList.add('loading');
  statusText.textContent='Searching TVMaze…';
  try{
    const url='https://api.tvmaze.com/search/shows?q='+encodeURIComponent(query);
    const response=await fetch(url);
    if(!response.ok)throw new Error('Search failed');
    const data=await response.json();
    title.textContent='Search Results';
    renderShows(data.map(item=>item.show));
    statusText.textContent=data.length
      ? 'Select a show to open its TVMaze page.'
      : 'No shows found. Try another title.';
  }catch(error){
    statusText.textContent='Search could not load. Check your internet connection.';
  }
  statusText.classList.remove('loading');
}

function renderShows(shows){
  results.replaceChildren();
  count.textContent=shows.length+' shows';
  if(!shows.length){
    const empty=document.createElement('div');
    empty.className='empty';
    empty.textContent='No shows found. Try another title.';
    results.append(empty);
    return;
  }
  shows.forEach(show=>results.append(makeCard(show)));
}

function makeCard(show){
  const card=document.createElement('article');
  card.className='card';
  const poster=document.createElement('div');
  poster.className='poster';

  if(show.image&&show.image.medium){
    const image=document.createElement('img');
    image.src=show.image.medium;
    image.alt='Poster for '+show.name;
    image.loading='lazy';
    poster.append(image);
  }else{
    const name=document.createElement('div');
    name.className='poster-name';
    name.textContent=show.name;
    poster.append(name);
  }

  const badge=document.createElement('span');
  badge.className='badge';
  badge.textContent=show.rating&&show.rating.average
    ? '⭐ Top Rated'
    : '✦ Trending Pick';
  poster.append(badge);

  const body=document.createElement('div');
  body.className='card-body';
  const heading=document.createElement('h3');
  heading.textContent=show.name||'Untitled show';

  const meta=document.createElement('div');
  meta.className='meta';
  const year=show.premiered?show.premiered.slice(0,4):'Selected';
  const genres=(show.genres||[]).slice(0,2).join(' · ')||'Series';
  meta.textContent=year+' · '+genres;

  const summary=document.createElement('p');
  summary.className='summary';
  summary.textContent=plainText(show.summary)||'Explore this series on TVMaze.';

  const link=document.createElement('a');
  link.className='details-link';
  link.href=show.url||'https://www.tvmaze.com/search?q='+encodeURIComponent(show.name);
  link.target='_blank';
  link.rel='noopener';
  link.textContent='View on TVMaze ↗';

  body.append(heading,meta,summary,link);
  card.append(poster,body);
  return card;
}

function plainText(value){
  return new DOMParser()
    .parseFromString(value||'','text/html')
    .body.textContent.trim().slice(0,180);
}

$('#searchForm').addEventListener('submit',event=>{
  event.preventDefault();
  const query=$('#query').value.trim();
  if(query)searchShows(query);
});

loadTrending();