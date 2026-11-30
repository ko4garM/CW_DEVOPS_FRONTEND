import { useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  FlaskConical,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Server,
  Settings,
  Trash2,
  Wifi,
  WifiOff,
  X,
  Zap,
} from "lucide-react";
import {
  api,
  type Experiment,
  type ExperimentResult,
  type ComparisonResponse,
} from "./api/client";
import { getServerUrl, saveServerUrl } from "./utils/serverUrl";
import "./App.css";

type Page = "overview" | "experiments" | "settings";

function App() {
  const [page, setPage] = useState<Page>("overview");
  const [serverUrl, setServerInput] = useState(getServerUrl());
  const [connected, setConnected] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedExperiment, setSelectedExperiment] =
    useState<Experiment | null>(null);
  const [results, setResults] = useState<ExperimentResult[]>([]);
  const [comparison, setComparison] = useState<ComparisonResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showAddResult, setShowAddResult] = useState(false);
  const [algorithm, setAlgorithm] = useState("");
  const [inputSize, setInputSize] = useState("");
  const [executionTime, setExecutionTime] = useState("");
  const [memoryUsage, setMemoryUsage] = useState("");
  const [accuracy, setAccuracy] = useState("");
  const [savingResult, setSavingResult] = useState(false);
  async function loadExperiments() {
    setLoading(true);
    setError("");

    try {
      const data = await api.getExperiments();
      setExperiments(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось загрузить эксперименты",
      );
    } finally {
      setLoading(false);
    }
  }

  async function openExperiment(experiment: Experiment) {
    setSelectedExperiment(experiment);
    setComparison(null);
    setError("");
    setDetailLoading(true);

    try {
      const data = await api.getResults(experiment.id);
      setResults(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось загрузить результаты эксперимента",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function loadComparison() {
    if (!selectedExperiment) return;

    setError("");
    setDetailLoading(true);

    try {
      const data = await api.compareExperiment(selectedExperiment.id);
      setComparison(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось сравнить алгоритмы",
      );
    } finally {
      setDetailLoading(false);
    }
  }

  async function createResult(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedExperiment) return;

    setSavingResult(true);
    setError("");

    try {
      await api.createResult(selectedExperiment.id, {
        algorithm: algorithm.trim(),
        input_size: Number(inputSize),
        execution_time_ms: Number(executionTime),
        memory_usage_mb: Number(memoryUsage),
        accuracy: Number(accuracy),
      });

      setAlgorithm("");
      setInputSize("");
      setExecutionTime("");
      setMemoryUsage("");
      setAccuracy("");
      setShowAddResult(false);
      setComparison(null);

      const data = await api.getResults(selectedExperiment.id);
      setResults(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось добавить измерение",
      );
    } finally {
      setSavingResult(false);
    }
  }

  async function connectToServer() {
    setChecking(true);
    setError("");
    setConnected(false);

    try {
      const normalized = serverUrl.trim().replace(/\/+$/, "");
      if (!normalized) {
        throw new Error("Укажите адрес сервера");
      }

      saveServerUrl(normalized);
      setServerInput(normalized);

      await api.checkHealth();
      setConnected(true);
      await loadExperiments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось подключиться к серверу",
      );
    } finally {
      setChecking(false);
    }
  }

  async function createExperiment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) return;

    try {
      await api.createExperiment({
        name: name.trim(),
        description: description.trim(),
      });

      setName("");
      setDescription("");
      setShowCreate(false);
      await loadExperiments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось создать эксперимент",
      );
    }
  }

  async function deleteExperiment(id: number) {
    if (!window.confirm("Удалить эксперимент и все его результаты?")) return;

    try {
      await api.deleteExperiment(id);
      await loadExperiments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось удалить эксперимент",
      );
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => connectToServer());
    // Автоматическое подключение при первом открытии приложения.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigation = [
    { id: "overview" as const, label: "Обзор", icon: LayoutDashboard },
    { id: "experiments" as const, label: "Эксперименты", icon: FlaskConical },
    { id: "settings" as const, label: "Подключение", icon: Settings },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={22} />
          </div>
          <div>
            <div className="brand-name">Experiment</div>
            <div className="brand-subtitle">COMPARATOR</div>
          </div>
        </div>

        <div className="nav-caption">РАБОЧЕЕ ПРОСТРАНСТВО</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => setPage(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="server-mini">
            <div className="server-mini-icon">
              <Server size={17} />
            </div>
            <div className="server-mini-info">
              <span>Сервер API</span>
              <strong className={connected ? "online" : "offline"}>
                {connected ? "Подключён" : "Не подключён"}
              </strong>
            </div>
            <span className={`status-dot ${connected ? "online-dot" : ""}`} />
          </div>
          <div className="sidebar-footer">Experiment Comparator · 1.0</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Рабочее пространство</span>
            <span className="breadcrumb-separator">/</span>
            <strong>
              {page === "overview"
                ? "Обзор"
                : page === "experiments"
                  ? "Эксперименты"
                  : "Подключение"}
            </strong>
          </div>

          <div className="topbar-right">
            <div className={`connection-badge ${connected ? "connected" : ""}`}>
              {connected ? <Wifi size={15} /> : <WifiOff size={15} />}
              {connected ? "Сервер доступен" : "Нет соединения"}
            </div>
            <button
              className="icon-button"
              title="Обновить данные"
              onClick={() => void connectToServer()}
              disabled={checking}
            >
              <RefreshCw size={17} className={checking ? "spin" : ""} />
            </button>
          </div>
        </header>

        <div className="content-area">
          {page === "settings" ? (
            <section className="settings-page">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">КОНФИГУРАЦИЯ</div>
                  <h1>Подключение к серверу</h1>
                  <p>
                    Укажите адрес backend-сервера для работы с экспериментами.
                  </p>
                </div>
              </div>

              <div className="panel settings-panel">
                <div className="panel-title">
                  <Server size={19} />
                  <h2>Адрес API</h2>
                </div>
                <label htmlFor="server-url">URL сервера</label>
                <div className="server-input-row">
                  <input
                    id="server-url"
                    value={serverUrl}
                    onChange={(event) => setServerInput(event.target.value)}
                    placeholder="http://localhost:8080"
                  />
                  <button
                    className="primary-button"
                    onClick={() => void connectToServer()}
                    disabled={checking}
                  >
                    {checking ? "Проверка..." : "Подключиться"}
                  </button>
                </div>
                <p className="field-hint">Например: http://localhost:8080</p>
                <div className="settings-status">
                  <span
                    className={`status-dot ${connected ? "online-dot" : ""}`}
                  />
                  {connected
                    ? "Соединение с сервером установлено"
                    : "Соединение с сервером не установлено"}
                </div>
                <div className="info-note">
                  Адрес автоматически сохраняется в localStorage браузера и
                  используется при следующих посещениях приложения.
                </div>
              </div>
            </section>
          ) : selectedExperiment ? (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">
                    ЭКСПЕРИМЕНТ #{selectedExperiment.id}
                  </div>
                  <h1>{selectedExperiment.name}</h1>
                  <p>{selectedExperiment.description || "Без описания"}</p>
                </div>
                <div className="heading-actions">
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setSelectedExperiment(null);
                      setResults([]);
                      setComparison(null);
                      setError("");
                    }}
                  >
                    Назад к экспериментам
                  </button>
                  <button
                    className="primary-button"
                    onClick={() => setShowAddResult(true)}
                    disabled={!connected}
                  >
                    <Plus size={17} />
                    Добавить измерение
                  </button>
                </div>
              </section>

              {error && (
                <div className="error-banner">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                  <button onClick={() => setError("")} aria-label="Закрыть">
                    <X size={17} />
                  </button>
                </div>
              )}

              {detailLoading ? (
                <div className="empty-state">
                  <RefreshCw size={25} className="spin" />
                  <p>Загружаем данные эксперимента...</p>
                </div>
              ) : (
                <>
                  <section className="panel experiments-panel">
                    <div className="panel-header">
                      <div>
                        <h2>Измерения</h2>
                        <p>Всего записей: {results.length}</p>
                      </div>
                      <button
                        className="secondary-button"
                        onClick={() => void openExperiment(selectedExperiment)}
                      >
                        <RefreshCw size={15} />
                        Обновить
                      </button>
                    </div>

                    {results.length === 0 ? (
                      <div className="empty-state">
                        <Activity size={27} />
                        <h3>Измерений пока нет</h3>
                        <p>
                          Добавьте первое измерение для сравнения алгоритмов.
                        </p>
                      </div>
                    ) : (
                      <div className="table-wrapper">
                        <table>
                          <thead>
                            <tr>
                              <th>Алгоритм</th>
                              <th>Размер входа</th>
                              <th>Время (мс)</th>
                              <th>Память (МБ)</th>
                              <th>Точность (%)</th>
                              <th>Дата</th>
                            </tr>
                          </thead>
                          <tbody>
                            {results.map((result) => (
                              <tr key={result.id}>
                                <td>
                                  <strong>{result.algorithm}</strong>
                                </td>
                                <td>
                                  {result.input_size.toLocaleString("ru-RU")}
                                </td>
                                <td>{result.execution_time_ms.toFixed(3)}</td>
                                <td>{result.memory_usage_mb.toFixed(3)}</td>
                                <td>{result.accuracy.toFixed(2)}%</td>
                                <td>
                                  {new Date(result.created_at).toLocaleString(
                                    "ru-RU",
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  <section className="panel experiments-panel">
                    <div className="panel-header">
                      <div>
                        <h2>Сравнение алгоритмов</h2>
                        <p>
                          Средние показатели для каждого размера входных данных
                        </p>
                      </div>
                      <button
                        className="primary-button"
                        onClick={() => void loadComparison()}
                        disabled={results.length === 0}
                      >
                        <Activity size={16} />
                        Сравнить алгоритмы
                      </button>
                    </div>

                    {comparison &&
                      (comparison.comparisons.length === 0 ? (
                        <div className="empty-state">
                          <p>Недостаточно данных для сравнения.</p>
                        </div>
                      ) : (
                        comparison.comparisons.map((group) => (
                          <div
                            className="comparison-group"
                            key={group.input_size}
                          >
                            <h3>
                              Размер входа:{" "}
                              {group.input_size.toLocaleString("ru-RU")}
                            </h3>
                            <div className="table-wrapper">
                              <table>
                                <thead>
                                  <tr>
                                    <th>Алгоритм</th>
                                    <th>Измерений</th>
                                    <th>Среднее время (мс)</th>
                                    <th>Средняя память (МБ)</th>
                                    <th>Средняя точность (%)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {group.algorithms.map((algorithm) => (
                                    <tr key={algorithm.algorithm}>
                                      <td>
                                        <strong>{algorithm.algorithm}</strong>
                                      </td>
                                      <td>{algorithm.measurements}</td>
                                      <td>
                                        {algorithm.avg_execution_time_ms.toFixed(
                                          3,
                                        )}
                                      </td>
                                      <td>
                                        {algorithm.avg_memory_usage_mb.toFixed(
                                          3,
                                        )}
                                      </td>
                                      <td>
                                        {algorithm.avg_accuracy.toFixed(2)}%
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <div className="comparison-winners">
                              <span>
                                Быстрее всех: <strong>{group.fastest}</strong>
                              </span>
                              <span>
                                Меньше памяти:{" "}
                                <strong>{group.most_memory_efficient}</strong>
                              </span>
                              <span>
                                Выше точность:{" "}
                                <strong>{group.highest_accuracy}</strong>
                              </span>
                            </div>
                          </div>
                        ))
                      ))}
                  </section>
                </>
              )}
            </>
          ) : (
            <>
              <section className="page-heading">
                <div>
                  <div className="eyebrow">
                    {page === "overview"
                      ? "ГЛАВНАЯ ПАНЕЛЬ"
                      : "УПРАВЛЕНИЕ ДАННЫМИ"}
                  </div>
                  <h1>
                    {page === "overview"
                      ? "Обзор экспериментов"
                      : "Мои эксперименты"}
                  </h1>
                  <p>
                    Управляйте вычислительными экспериментами и анализируйте
                    результаты алгоритмов.
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => setShowCreate(true)}
                  disabled={!connected}
                >
                  <Plus size={18} />
                  Новый эксперимент
                </button>
              </section>

              {error && (
                <div className="error-banner">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                  <button onClick={() => setError("")} aria-label="Закрыть">
                    <X size={17} />
                  </button>
                </div>
              )}

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon purple">
                    <FlaskConical size={21} />
                  </div>
                  <div className="stat-label">Всего экспериментов</div>
                  <div className="stat-value">{experiments.length}</div>
                  <div className="stat-description">В базе данных</div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon green">
                    <Activity size={21} />
                  </div>
                  <div className="stat-label">Состояние сервера</div>
                  <div
                    className={`stat-value ${connected ? "value-green" : "value-muted"}`}
                  >
                    {connected ? "Online" : "Offline"}
                  </div>
                  <div className="stat-description">
                    {connected
                      ? "API отвечает на запросы"
                      : "Ожидание подключения"}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">
                    <Zap size={21} />
                  </div>
                  <div className="stat-label">Адрес сервера</div>
                  <div className="stat-url">{getServerUrl()}</div>
                  <div className="stat-description">Текущий API endpoint</div>
                </div>
              </section>

              <section className="panel experiments-panel">
                <div className="panel-header">
                  <div>
                    <h2>
                      {page === "overview"
                        ? "Последние эксперименты"
                        : "Все эксперименты"}
                    </h2>
                    <p>Список экспериментов, сохранённых на сервере</p>
                  </div>
                  <button
                    className="secondary-button"
                    onClick={() => void loadExperiments()}
                    disabled={loading || !connected}
                  >
                    <RefreshCw size={15} className={loading ? "spin" : ""} />
                    Обновить
                  </button>
                </div>

                {!connected ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <WifiOff size={27} />
                    </div>
                    <h3>Нет подключения к серверу</h3>
                    <p>Укажите адрес backend-сервера и проверьте соединение.</p>
                    <button
                      className="secondary-button"
                      onClick={() => setPage("settings")}
                    >
                      Настроить подключение
                    </button>
                  </div>
                ) : loading ? (
                  <div className="empty-state">
                    <RefreshCw size={25} className="spin" />
                    <p>Загружаем эксперименты...</p>
                  </div>
                ) : experiments.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <FlaskConical size={27} />
                    </div>
                    <h3>Пока нет экспериментов</h3>
                    <p>Создайте первый эксперимент, чтобы начать работу.</p>
                    <button
                      className="primary-button"
                      onClick={() => setShowCreate(true)}
                    >
                      <Plus size={17} />
                      Создать эксперимент
                    </button>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Название</th>
                          <th>Описание</th>
                          <th>Создан</th>
                          <th className="actions-column">Действия</th>
                        </tr>
                      </thead>
                      <tbody>
                        {experiments.map((experiment) => (
                          <tr
                            key={experiment.id}
                            className="clickable-row"
                            onClick={() => void openExperiment(experiment)}
                          >
                            <td>
                              <div className="experiment-name">
                                <div className="experiment-icon">
                                  <FlaskConical size={17} />
                                </div>
                                <div>
                                  <strong>{experiment.name}</strong>
                                  <span>#{experiment.id}</span>
                                </div>
                              </div>
                            </td>
                            <td className="description-cell">
                              {experiment.description || "Без описания"}
                            </td>
                            <td>
                              {experiment.created_at
                                ? new Date(
                                    experiment.created_at,
                                  ).toLocaleDateString("ru-RU")
                                : "—"}
                            </td>
                            <td className="actions-column">
                              <button
                                className="delete-button"
                                title="Удалить эксперимент"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  void deleteExperiment(experiment.id);
                                }}
                              >
                                <Trash2 size={17} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {showCreate && (
            <div
              className="modal-backdrop"
              onClick={() => setShowCreate(false)}
            >
              <div
                className="modal"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="modal-header">
                  <div>
                    <div className="eyebrow">НОВАЯ ЗАПИСЬ</div>
                    <h2>Создать эксперимент</h2>
                  </div>
                  <button
                    className="icon-button"
                    onClick={() => setShowCreate(false)}
                    aria-label="Закрыть"
                  >
                    <X size={19} />
                  </button>
                </div>

                <form onSubmit={createExperiment}>
                  <label htmlFor="experiment-name">
                    Название эксперимента *
                  </label>
                  <input
                    id="experiment-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Например, Сравнение алгоритмов сортировки"
                    required
                    autoFocus
                  />

                  <label htmlFor="experiment-description">Описание</label>
                  <textarea
                    id="experiment-description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Краткое описание эксперимента..."
                    rows={4}
                  />

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setShowCreate(false)}
                    >
                      Отмена
                    </button>
                    <button type="submit" className="primary-button">
                      <CheckCircle2 size={17} />
                      Создать
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {showAddResult && (
            <div
              className="modal-backdrop"
              onClick={() => setShowAddResult(false)}
            >
              <div
                className="modal"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="modal-header">
                  <div>
                    <div className="eyebrow">НОВОЕ ИЗМЕРЕНИЕ</div>
                    <h2>Добавить результат</h2>
                  </div>
                  <button
                    className="icon-button"
                    onClick={() => setShowAddResult(false)}
                    aria-label="Закрыть"
                    type="button"
                  >
                    <X size={19} />
                  </button>
                </div>

                <form onSubmit={createResult}>
                  <label htmlFor="result-algorithm">Название алгоритма *</label>
                  <input
                    id="result-algorithm"
                    value={algorithm}
                    onChange={(event) => setAlgorithm(event.target.value)}
                    placeholder="Например, QuickSort"
                    required
                    maxLength={100}
                  />

                  <label htmlFor="result-input-size">
                    Размер входных данных *
                  </label>
                  <input
                    id="result-input-size"
                    type="number"
                    value={inputSize}
                    onChange={(event) => setInputSize(event.target.value)}
                    placeholder="1000"
                    min="1"
                    step="1"
                    required
                  />

                  <label htmlFor="result-execution-time">
                    Время выполнения (мс) *
                  </label>
                  <input
                    id="result-execution-time"
                    type="number"
                    value={executionTime}
                    onChange={(event) => setExecutionTime(event.target.value)}
                    placeholder="12.5"
                    min="0"
                    step="any"
                    required
                  />

                  <label htmlFor="result-memory">
                    Использование памяти (МБ) *
                  </label>
                  <input
                    id="result-memory"
                    type="number"
                    value={memoryUsage}
                    onChange={(event) => setMemoryUsage(event.target.value)}
                    placeholder="4.2"
                    min="0"
                    step="any"
                    required
                  />

                  <label htmlFor="result-accuracy">Точность (%) *</label>
                  <input
                    id="result-accuracy"
                    type="number"
                    value={accuracy}
                    onChange={(event) => setAccuracy(event.target.value)}
                    placeholder="98.5"
                    min="0"
                    max="100"
                    step="any"
                    required
                  />

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setShowAddResult(false)}
                      disabled={savingResult}
                    >
                      Отмена
                    </button>
                    <button
                      type="submit"
                      className="primary-button"
                      disabled={savingResult}
                    >
                      <CheckCircle2 size={17} />
                      {savingResult ? "Сохранение..." : "Сохранить"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
