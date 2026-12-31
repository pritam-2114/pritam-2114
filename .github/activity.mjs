import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const day = 86400000;
const iso = time => new Date(time).toISOString().slice(0, 10);
const number = n => n.toLocaleString('en-US');

async function query(fields, variables = {}) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.GH_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: fields, variables }),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status);
  const { data, errors } = await response.json();
  if (errors?.length || !data?.user) throw new Error(errors?.[0]?.message || 'No profile data');
  return data.user;
}

// GitHub limits calendar queries to one year. Join the dates before counting runs.
async function activity(login, today) {
  const info = await query(`query($login:String!) {
    user(login:$login) {
      createdAt
      repositories(first:100, ownerAffiliations:OWNER, privacy:PUBLIC) {
        totalCount nodes { stargazerCount languages(first:10) { totalSize edges { size node { name } } } } pageInfo { hasNextPage endCursor }
      }
    }
  }`, {login});
  const languages = new Map();
  let bytes = 0;
  let page = info.repositories, stars = 0;
  while (true) {
    for (const repo of page.nodes) {
      stars += repo.stargazerCount;
      bytes += repo.languages.totalSize;
      for (const {size, node} of repo.languages.edges) {
        languages.set(node.name,(languages.get(node.name)||0)+size);
      }
    }
    if (!page.pageInfo.hasNextPage) break;
    page = (await query(`query($login:String!, $cursor:String!) {
      user(login:$login) {
        repositories(first:100, after:$cursor, ownerAffiliations:OWNER, privacy:PUBLIC) {
          nodes { stargazerCount languages(first:10) { totalSize edges { size node { name } } } } pageInfo { hasNextPage endCursor }
        }
      }
    }`, {login, cursor:page.pageInfo.endCursor})).repositories;
  }
  const days = new Map();
  const firstYear = Number(info.createdAt.slice(0, 4));
  for (let year = firstYear; year <= Number(today.slice(0, 4)); year++) {
    const end = Math.min(Date.parse(year+'-12-31'), Date.parse(today));
    const from = year+'-01-01T00:00:00Z', to = iso(end)+'T23:59:59Z';
    const {contributionsCollection} = await query(`query($login:String!, $from:DateTime!, $to:DateTime!) {
      user(login:$login) {
        contributionsCollection(from:$from, to:$to) {
          contributionCalendar { weeks { contributionDays { date contributionCount } } }
        }
      }
    }`, {login, from, to});
    for (const week of contributionsCollection.contributionCalendar.weeks) {
      for (const d of week.contributionDays) {
        if (d.date <= today) days.set(d.date,d.contributionCount);
      }
    }
  }
  if (!days.has(today)) throw new Error('Incomplete contribution calendar');
  const from = iso(Date.parse(today) - 364*day)+'T00:00:00Z';
  const to = today+'T23:59:59Z';
  const {contributionsCollection: recent} = await query(`query($login:String!, $from:DateTime!, $to:DateTime!) {
    user(login:$login) {
      contributionsCollection(from:$from, to:$to) {
        totalCommitContributions totalPullRequestContributions totalIssueContributions
        contributionCalendar { totalContributions }
      }
    }
  }`, {login, from, to});
  return { days, stars, recent, languages, bytes, repos:info.repositories.totalCount };
}

export function streaks(days, today) {
  let total = 0, current = 0, longest = 0, last, bestEnd;
  const active = [...days.keys()].filter(d => d <= today && days.get(d) > 0).sort();
  for (const date of active) {
    total += days.get(date);
    current = last && Date.parse(date)-Date.parse(last) === day ? current+1 : 1;
    if (current >= longest) { longest = current; bestEnd = date; }
    last = date;
  }
  // A streak ending yesterday stays live until the current UTC day is over.
  if (!last || Date.parse(today)-Date.parse(last) > day) current = 0;
  return { total, current, longest, last, bestEnd };
}

function label(date, year=true) {
  return new Date(date).toLocaleDateString('en-US', {
    month:'short', day:'numeric', year:year?'numeric':undefined, timeZone:'UTC'
  });
}
function range(end, count) {
  if (!count) return 'No active days';
  if (count === 1) return label(end);
  const start = iso(Date.parse(end) - (count-1)*day);
  return label(start, start.slice(0,4)!==end.slice(0,4)) + ' – ' + label(end);
}

function languageChart({languages, bytes:total}) {
  const sorted = [...languages].sort((a,b) => b[1]-a[1]);
  if (!total) throw new Error('Missing language data');
  const top = sorted.slice(0,3);
  const other = total - top.reduce((sum,[,bytes]) => sum + bytes,0);
  if (other) top.push(['Other', other]);
  const escape = name => name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const colors = ['#b29be5','#ebbc73','#87b9ee','#86d6ae'];
  let offset=23;
  const rows=top.map(([name,bytes],i) => {
    const width=500*bytes/total, x=i%2?303:23, y=i<2?95:122, fill=colors[i];
    const rect=`<rect x="${offset.toFixed(3)}" y="53" width="${width.toFixed(3)}" height="10" fill="${fill}"/>`;
    offset+=width;
    return rect+`
    <circle cx="${x+5}" cy="${y-5}" r="5" fill="${fill}"/>
    <text x="${x+18}" y="${y}">${escape(name)}</text>
    <text x="${x+207}" y="${y}" text-anchor="end" fill="#b0bcc9">${(100*bytes/total).toFixed(1)}%</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="546" height="151" viewBox="0 0 546 151" role="img">
  <title>Languages by bytes across my public repos, including forks</title>
  <rect x="1" y="1" width="544" height="149" rx="14" fill="#161b22" stroke="#343e49"/>
  <g font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#f0f5fa">
    <text x="23" y="33" font-size="17" font-weight="600" fill="#bda9ee">Languages</text>
    <text x="523" y="33" text-anchor="end" font-size="13" fill="#b0bcc9">Public code by size · includes forks</text>
    ${rows.join('\n    ')}
  </g>
</svg>\n`;
}

function card({days, stars, recent, repos}, today) {
  const {total,current,longest,last,bestEnd} = streaks(days, today);
  const duration = n => n + (n === 1 ? ' day' : ' days');
  const green='#86d6ae', peach='#ffb482', blue='#99c7ff', muted='#b0bcc9', white='#f0f5fa';
  const text=(x,y,value,size=15,color=white,weight=400,align='start') =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${align}">${value}</text>`;
  function row(x,y,title,value) {
    return text(x,y,title,15,muted) + text(x+207,y,number(value),16,white,600,'end');
  }
  function metric(x,value,title,subtitle,color) {
    return text(x,247,number(value),32,color,700,'middle') +
      text(x,273,title,15,white,600,'middle') +
      text(x,296,subtitle,12,muted,400,'middle');
  }
  const history = Array.from({length:28}, (_,i) => {
    const date=iso(Date.parse(today)-(27-i)*day);
    const count=days.get(date)||0;
    const color=count>=8?'#9ce7b6':count>=4?'#61bd91':count>=2?'#3c926f':count?'#32725c':'#28323d';
    return `<rect x="${23+i*18}" y="332" width="14" height="14" rx="3" fill="${color}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="546" height="388" viewBox="0 0 546 388" role="img">
  <title>${total} contributions, current streak ${duration(current)}, longest streak ${duration(longest)}</title>
  <g font-family="Segoe UI, Arial, sans-serif">
    <rect x="1" y="1" width="544" height="169" rx="14" fill="#161b22" stroke="#343e49"/>
    ${text(23,34,'Past 365 days',17,green,600)}
    ${text(523,34,label(today),13,muted,400,'end')}
    ${row(23,68,'Contributions',recent.contributionCalendar.totalContributions)}
    ${row(303,68,'Commits',recent.totalCommitContributions)}
    ${row(23,97,'Pull requests',recent.totalPullRequestContributions)}
    ${row(303,97,'Issues opened',recent.totalIssueContributions)}
    <path d="M23 116H523" stroke="#343e49"/>
    ${row(23,147,'Public repos · now',repos)}
    ${row(303,147,'Stars earned · all time',stars)}
    <rect x="1" y="183" width="544" height="204" rx="14" fill="#161b22" stroke="#343e49"/>
    <path d="M184 213V300M362 213V300" stroke="#343e49"/>
    ${metric(93,total,'Contributions','All time',blue)}
    ${metric(273,current,'Current streak',current?range(last,current):'No active streak',peach)}
    ${metric(453,longest,'Longest streak',range(bestEnd,longest),green)}
    ${history}
    ${text(23,369,'Last 28 days',13,muted)}
    ${text(523,369,'Streaks in days · UTC',13,muted,400,'end')}
  </g>
</svg>\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const today = iso(Date.now());
  const stats = await activity(process.env.GITHUB_REPOSITORY_OWNER || 'pritam-2114', today);
  writeFileSync('activity.svg',card(stats,today));
  writeFileSync('languages.svg',languageChart(stats));
}
