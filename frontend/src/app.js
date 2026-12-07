import React, { useState, useEffect } from "react";
import axios from "axios";
import "./app.css";

const emptyProject = {
  name: "",
  school: "",
  category: "",
  status: "Planejado",
  description: "",
};

function App() {
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [newProject, setNewProject] = useState(emptyProject);
  const [editingProject, setEditingProject] = useState(null);
  const [editValues, setEditValues] = useState(emptyProject);
  const [search, setSearch] = useState("");
  const [schoolFilter, setSchoolFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [view, setView] = useState("projects");
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const selectedProject = projects.find((project) => project._id === selectedProjectId);
  const schools = [...new Set(projects.map((project) => project.school).filter(Boolean))].sort();
  const categories = [...new Set(projects.map((project) => project.category).filter(Boolean))].sort();
  const filteredProjects = projects.filter((project) =>
    (project.name || "").toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR")) &&
    (!schoolFilter || project.school === schoolFilter) &&
    (!categoryFilter || project.category === categoryFilter) &&
    (!statusFilter || project.status === statusFilter)
  );
  // Função para buscar projetos do backend
  useEffect(() => {
    axios
      .get("http://localhost:5000/projects")
      .then((response) => setProjects(response.data))
      .catch((error) => {
        console.error("Erro ao buscar projetos:", error);
        setLoadError(true);
      })
      .finally(() => setLoadingProjects(false));
  }, []);
  // Função para lidar com mudanças nos campos de formulário
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProject((prevState) => ({ ...prevState, [name]: value }));
  };
  // Função para adicionar um novo projeto
  const handleAddProject = (event) => {
    event.preventDefault();
    axios
      .post("http://localhost:5000/projects", newProject)
      .then((response) => {
        setProjects((currentProjects) => [
          ...currentProjects,
          { ...newProject, _id: response.data },
        ]);
        setNewProject(emptyProject);
        setView("projects");
        scrollToSection("projectList");
      })
      .catch((error) => console.error("Erro ao adicionar projeto:", error));
  };
  // Função para deletar um projeto
  const handleDeleteProject = (projectId) => {
    axios
      .delete(`http://localhost:5000/projects/${projectId}`)
      .then((response) => {
        setProjects(projects.filter((project) => project._id !== projectId));
        if (selectedProjectId === projectId) {
          setSelectedProjectId(null);
          setView("projects");
        }
      })
      .catch((error) => console.error("Erro ao deletar projeto:", error));
  };
  // Função para iniciar a edição de um projeto
  const handleEditProject = (project) => {
    setView("projects");
    setEditingProject(project._id);
    setEditValues({
      name: project.name || "",
      community: project.community || "",
      need: project.need || "",
      beneficiaries: project.beneficiaries || "",
      school: project.school || "",
      category: project.category || "",
      status: project.status || "",
      description: project.description || "",
    });
    scrollToSection(`updateProject_${project._id}`); // Rola para o formulário de atualização
  };
  // Função para atualizar um projeto existente
  const handleUpdateProject = () => {
    axios
      .put(`http://localhost:5000/projects/${editingProject}`, editValues)
      .then((response) => {
        setProjects(
          projects.map((project) =>
            project._id === editingProject
              ? { ...project, ...editValues }
              : project,
          ),
        );
        setEditingProject(null);
        setEditValues(emptyProject);
      })
      .catch((error) => console.error("Erro ao atualizar projeto:", error));
  };
  // Função para rolar a tela para uma seção específica
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };
  return (
    <div className="app-shell">
      {/* Menu superior */}
      <nav className="sidebar" aria-label="Menu principal">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">E</span>
          <span><strong>EducaProjetos</strong><small>Gestão educacional</small></span>
        </div>
        <p className="sidebar-label">Menu principal</p>
        <button className={view !== "add" ? "nav-button active" : "nav-button"} onClick={() => setView("projects")}>
          Lista de Projetos
        </button>
        <button className={view === "add" ? "nav-button active" : "nav-button"} onClick={() => setView("add")}>
          + Novo projeto
        </button>
        <div className="sidebar-note">
          <strong>Projetos que transformam</strong>
          <p>Organize iniciativas para as escolas públicas.</p>
        </div>
      </nav>
      <main className="main-content">
        <header className="topbar">
          <span>Escolas públicas <span aria-hidden="true">/</span> Projetos educacionais</span>
          <span className="topbar-status">Gestão de projetos</span>
        </header>
      {/* Seção de Lista de Projetos */}
      <section id="projectList" className="page-content" hidden={view !== "projects"}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">Painel de projetos</p>
            <h1>Projetos educacionais</h1>
            <p>Acompanhe as iniciativas das escolas públicas e seu andamento.</p>
          </div>
          <button className="button-primary" onClick={() => setView("add")}>+ Cadastrar projeto</button>
        </div>
        {loadingProjects ? (
          <p className="empty-message">Carregando projetos...</p>
        ) : loadError ? (
          <p className="empty-message" role="alert">Não foi possível carregar os projetos. Verifique a conexão e atualize a página.</p>
        ) : (
          <>
        <div className="summary-grid" aria-label="Resumo dos projetos">
          <div className="summary-card"><span>Total de projetos</span><strong>{projects.length}</strong></div>
          <div className="summary-card"><span>Em andamento</span><strong>{projects.filter((project) => project.status === "Em andamento").length}</strong></div>
          <div className="summary-card"><span>Planejados</span><strong>{projects.filter((project) => project.status === "Planejado").length}</strong></div>
          <div className="summary-card"><span>Concluídos</span><strong>{projects.filter((project) => project.status === "Concluído").length}</strong></div>
        </div>
        <div className="filters">
        <label>
          Buscar por nome
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>{" "}
        <label>
          Escola
          <select value={schoolFilter} onChange={(e) => setSchoolFilter(e.target.value)}>
            <option value="">Todas as escolas</option>
            {schoolFilter && !schools.includes(schoolFilter) && <option value={schoolFilter}>{schoolFilter}</option>}
            {schools.map((school) => <option key={school} value={school}>{school}</option>)}
          </select>
        </label>{" "}
        <label>
          Categoria
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categoryFilter && !categories.includes(categoryFilter) && <option value={categoryFilter}>{categoryFilter}</option>}
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>{" "}
        <label>
          Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Todos os status</option>
            <option value="Planejado">Planejado</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Concluído">Concluído</option>
          </select>
        </label>
        </div>
        {projects.length === 0 ? (
          <p className="empty-message">Nenhum projeto foi adicionado ainda.</p>
        ) : filteredProjects.length === 0 ? (
          <p className="empty-message">Nenhum projeto encontrado para os filtros selecionados.</p>
        ) : (
          <ul className="project-grid">
            {filteredProjects.map((project) => (
              <li key={project._id} className="project-card">
                <span className="status-badge">{project.status || "Status não informado"}</span>
                <h2>{project.name}</h2>
                <span className="project-category">{project.category || "Categoria não informada"}</span>
                <p className="project-description">{project.description}</p>
                <div className="project-metadata">
                {project.school && <><strong>Escola:</strong> {project.school}<br /></>}
                {project.community && (
                  <>
                    <strong>Comunidade atendida:</strong> {project.community}
                    <br />
                  </>
                )}
                {project.need && (
                  <>
                    <strong>Necessidade atendida:</strong> {project.need}
                    <br />
                  </>
                )}
                {project.beneficiaries && (
                  <>
                    <strong>Público beneficiado:</strong>{" "}
                    {project.beneficiaries}
                    <br />
                  </>
                )}
                </div>
                <div className="card-actions">
                <button onClick={() => { setSelectedProjectId(project._id); setView("details"); }}>
                  Ver detalhes
                </button>
                <button onClick={() => handleEditProject(project)}>
                  Editar
                </button>
                <button className="button-danger" onClick={() => handleDeleteProject(project._id)}>
                  Deletar
                </button>
                </div>
                {editingProject === project._id && (
                  <section
                    id={`updateProject_${project._id}`}
                    className="edit-form"
                  >
                    <h3>Atualizar Projeto</h3>
                    <input
                      type="text"
                      name="name"
                      value={editValues.name}
                      onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
                      placeholder="Nome do Projeto"
                    />
                    <br />
                    <input
                      type="text"
                      name="description"
                      value={editValues.description}
                      onChange={(e) => setEditValues({ ...editValues, description: e.target.value })}
                      placeholder="Descrição do Projeto"
                    />
                    <br />
                    <input
                      type="text"
                      name="community"
                      value={editValues.community}
                      onChange={(e) => setEditValues({ ...editValues, community: e.target.value })}
                      placeholder="Comunidade atendida"
                    />
                    <br />
                    <input
                      type="text"
                      name="need"
                      value={editValues.need}
                      onChange={(e) => setEditValues({ ...editValues, need: e.target.value })}
                      placeholder="Necessidade que o projeto atende"
                    />
                    <br />
                    <input
                      type="text"
                      name="beneficiaries"
                      value={editValues.beneficiaries}
                      onChange={(e) => setEditValues({ ...editValues, beneficiaries: e.target.value })}
                      placeholder="Público beneficiado"
                    />
                    <br />
                    <label>Escola responsável
                      <input type="text" value={editValues.school} onChange={(e) => setEditValues({ ...editValues, school: e.target.value })} />
                    </label>
                    <br />
                    <label>Categoria
                      <input type="text" value={editValues.category} onChange={(e) => setEditValues({ ...editValues, category: e.target.value })} />
                    </label>
                    <br />
                    <label>Status
                      <select value={editValues.status} onChange={(e) => setEditValues({ ...editValues, status: e.target.value })}>
                        <option value="">Não informado</option>
                        <option value="Planejado">Planejado</option>
                        <option value="Em andamento">Em andamento</option>
                        <option value="Concluído">Concluído</option>
                      </select>
                    </label>
                    <br />
                    <button onClick={handleUpdateProject}>
                      Salvar Alterações
                    </button>
                  </section>
                )}
              </li>
            ))}
          </ul>
        )}
          </>
        )}
      </section>
      {/* Seção para Adicionar Novo Projeto */}
      <section id="addProject" className="page-content form-page" hidden={view !== "add"}>
        <p className="eyebrow">Novo registro</p>
        <h1>Cadastrar projeto</h1>
        <p>
          Preencha as informações para organizar uma nova iniciativa educacional.
        </p>
        <form className="project-form" onSubmit={handleAddProject}>
          <div className="form-heading">
            <span className="form-number">01</span>
            <div><h2>Informações gerais</h2><p>Dados principais do projeto</p></div>
          </div>
          <label>
            Nome do Projeto
            <br />
            <input
              type="text"
              name="name"
              value={newProject.name}
              onChange={handleInputChange}
              placeholder="Ex.: Clube de leitura"
              required
            />
          </label>
          <br />
          <label>
            Escola responsável
            <br />
            <input
              type="text"
              name="school"
              value={newProject.school}
              onChange={handleInputChange}
              placeholder="Ex.: Escola Municipal Esperança"
              required
            />
          </label>
          <br />
          <label>
            Categoria
            <br />
            <input
              type="text"
              name="category"
              value={newProject.category}
              onChange={handleInputChange}
              placeholder="Ex.: Leitura"
            />
          </label>
          <br />
          <label>
            Status
            <br />
            <select
              name="status"
              value={newProject.status}
              onChange={handleInputChange}
            >
              <option value="Planejado">Planejado</option>
              <option value="Em andamento">Em andamento</option>
              <option value="Concluído">Concluído</option>
            </select>
          </label>
          <br />
          <label>
            Descrição das ações
            <br />
            <input
              type="text"
              name="description"
              value={newProject.description}
              onChange={handleInputChange}
              placeholder="Como o projeto ajudará os estudantes?"
              required
            />
          </label>
          <br />
          <div className="form-actions">
            <button type="button" onClick={() => setView("projects")}>Cancelar</button>
            <button type="submit" className="button-primary">Salvar projeto</button>
          </div>
        </form>
      </section>
      {view === "details" && selectedProject && (
        <section className="page-content details-page">
          <button className="back-button" onClick={() => setView("projects")}>← Voltar para projetos</button>
          <div className="page-heading">
            <div>
              <span className="status-badge">{selectedProject.status || "Status não informado"}</span>
              <h1>{selectedProject.name}</h1>
              <p className="project-category">{selectedProject.category || "Categoria não informada"}</p>
            </div>
            <div className="card-actions">
              <button onClick={() => handleEditProject(selectedProject)}>Editar</button>
              <button className="button-danger" onClick={() => handleDeleteProject(selectedProject._id)}>Deletar</button>
            </div>
          </div>
          <div className="details-grid">
            <article className="details-card">
              <h2>Sobre o projeto</h2>
              <p>{selectedProject.description}</p>
              {selectedProject.need && <><h3>Necessidade atendida</h3><p>{selectedProject.need}</p></>}
              {selectedProject.beneficiaries && <><h3>Público beneficiado</h3><p>{selectedProject.beneficiaries}</p></>}
            </article>
            <aside className="details-card">
              <h2>Informações do projeto</h2>
              <p><strong>Escola responsável</strong><br />{selectedProject.school || "Não informada"}</p>
              <p><strong>Categoria</strong><br />{selectedProject.category || "Não informada"}</p>
              <p><strong>Status</strong><br />{selectedProject.status || "Não informado"}</p>
              {selectedProject.community && <p><strong>Comunidade atendida</strong><br />{selectedProject.community}</p>}
            </aside>
          </div>
        </section>
      )}
      </main>
    </div>
  );
}
export default App;
