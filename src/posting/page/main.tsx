import { createRoot } from 'react-dom/client'
import { JsonClient } from '../../shared/page-client'
import { PostsApi } from '../page-api'
import { App } from './views/app'
import { ZonedTimes } from './zoned-times'
import '../../shared/base.css'
import '../../shared/grid.css'
import './styles.css'

const api = new PostsApi(new JsonClient(window.fetch.bind(window)))
const goToApproval = () => window.location.assign('/api/sign-in/approval')
const root = document.getElementById('root')
const times = ZonedTimes.buildForBrowser()
if (root) createRoot(root).render(<App api={api} onApprove={goToApproval} times={times} />)
