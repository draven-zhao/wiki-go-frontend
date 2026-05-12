import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import './App.css';

function App() {
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleSearch = async () => {
    if (!keyword.trim()) {
      setError('请输入搜索关键词')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ keyword: keyword.trim() }),
      })

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`)
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err.message || '搜索失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  // 解析来源内容，提取来源路径和内容
  const parseSource = (source) => {
    const lines = source.split('\n')
    let path = ''
    let content = source

    const pathLine = lines.find(line => line.startsWith('来源:'))
    if (pathLine) {
      path = pathLine.replace('来源:', '').trim()
      content = lines.slice(lines.indexOf(pathLine) + 1).join('\n')
    }

    return { path, content }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Wiki 知识库搜索</h1>
        <p>输入关键词，搜索相关知识并获取智能解答</p>
      </header>

      <div className="search-container">
        <div className="search-box">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="请输入搜索关键词，如：ISR副本同步"
            className="search-input"
            disabled={loading}
          />
          <button
            onClick={handleSearch}
            className="search-button"
            disabled={loading}
          >
            {loading ? '搜索中...' : '搜索'}
          </button>
        </div>
        {error && <div className="error-message">{error}</div>}
      </div>

      {result && (
        <div className="result-container">
          <div className="result-header">
            <h2>搜索结果：{result.keyword}</h2>
          </div>

          <div className="result-section">
            <h3>
              <span className="icon">📚</span>
              Wiki 来源 ({result.wiki_sources?.length || 0})
            </h3>
            {result.wiki_sources && result.wiki_sources.length > 0 ? (
              <div className="sources-container">
                {result.wiki_sources.map((source, index) => {
                  const { path, content } = parseSource(source)
                  return (
                    <div key={index} className="source-card">
                      {path && (
                        <div className="source-path">
                          <span className="icon">📄</span>
                          {path}
                        </div>
                      )}
                      <div className="source-content markdown-body">
                        <ReactMarkdown>{content}</ReactMarkdown>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="no-data">未找到相关Wiki来源</p>
            )}
          </div>

          <div className="result-section">
            <h3>
              <span className="icon">🤖</span>
              智能解答
            </h3>
            <div className="llm-answer markdown-body">
              {result.llm_answer ? (
                <ReactMarkdown>{result.llm_answer}</ReactMarkdown>
              ) : (
                '暂无解答'
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
