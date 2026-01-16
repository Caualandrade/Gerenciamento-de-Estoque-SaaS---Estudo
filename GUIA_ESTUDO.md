# Guia de Estudo: Arquitetura do InventoryPro

Este documento foi criado para estudantes e desenvolvedores que desejam entender os conceitos arquiteturais aplicados neste projeto. Aqui, dissecamos as decisões técnicas tomadas para criar um sistema SaaS (Software as a Service) seguro, escalável e organizado.

## 1. Arquitetura Multi-Tenant (SaaS)

O conceito de **Multi-Tenancy** refere-se a uma arquitetura onde uma única instância do software serve a múltiplos clientes (inquilinos/tenants), garantindo que os dados de um não sejam vistos pelo outro.

### Como implementamos:

Neste projeto, utilizamos a estratégia de **Discriminator Column** (Coluna Discriminadora), que é a abordagem mais simples e econômica para SaaS inicial.

- **Tabela `Tenants`**: Existe uma tabela central que cadastra as empresas.
- **Chave Estrangeira (FK)**: Todas as outras tabelas principais (`Users`, `Items`) possuem uma coluna `tenant_id`.
- **Isolamento Lógico**: O isolamento não acontece no banco de dados (todas as empresas estão na mesma tabela), mas sim na **camada de aplicação** (Código Python).

**Exemplo Prático (`app/crud/item.py`):**

```python
def get_items(db: Session, tenant_id: int, ...):
    return db.query(models.Item).filter(models.Item.tenant_id == tenant_id).all()
```

_Note que toda busca exige o `tenant_id`. Isso garante que o usuário A da Empresa X nunca receba dados da Empresa Y._

---

## 2. Autenticação e Autorização

### Autenticação (Quem é você?)

Utilizamos o padrão moderno **JWT (JSON Web Token)**.

1.  **Login**: O usuário envia email/senha.
2.  **Verificação**: O backend verifica o hash (usando `bcrypt` e `passlib`). _Nunca salvamos senhas puras._
3.  **Token**: Se correto, o backend assina um token criptografado (JWT) contendo o email do usuário e envia de volta.
4.  **Sessão Stateless**: O servidor não guarda sessão. O Front-end deve enviar esse Token no cabeçalho (`Authorization: Bearer <token>`) de cada requisição. Se o token for válido, o servidor sabe quem é o usuário.

### Autorização (O que você pode fazer?)

Utilizamos **RBAC (Role-Based Access Control)** simplificado.

- No modelo de usuário, adicionamos o campo `role`.
- Nos endpoints (rotas), verificamos esse campo antes de executar a ação.

**Exemplo (`app/api/endpoints/auth.py`):**

```python
if current_user.role != "ADMIN":
    raise HTTPException(status_code=403, detail="Only admins can create users")
```

---

## 3. Arquitetura da API REST com FastAPI

O projeto segue uma arquitetura limpa, separando responsabilidades para facilitar a manutenção.

### Estrutura de Camadas:

1.  **Models (`app/models/`)**: Representam as **tabelas do banco de dados**. Usam SQLAlchemy.
2.  **Schemas (`app/schemas/`)**: Representam os **dados que entram e saem da API**. Usam Pydantic. Isso é crucial para validar dados (tipagem forte) e filtrar o que é enviado para o usuário (DTOs).
3.  **CRUD (`app/crud/`)**: Contém a **regra de negócio** pura e acesso ao banco. Não sabem nada sobre rotas HTTP, apenas recebem dados e salvam/leem.
4.  **API/Endpoints (`app/api/`)**: A "porta de entrada". Recebem a requisição HTTP, validam o token, chamam o CRUD e devolvem a resposta HTTP.

### Injeção de Dependência (`Depends`)

Uma das features mais poderosas do FastAPI. Usamos para:

- **Banco de Dados**: `db: Session = Depends(get_db)` - Cria e fecha a conexão com o banco automaticamente a cada requisição.
- **Usuário Atual**: `current_user = Depends(get_current_user)` - Lê o token, valida, busca o usuário no banco e o injeta na função. Se o token for inválido, a rota nem executa.

---

## 4. Bibliotecas Utilizadas (Libs)

- **FastAPI**: O framework web. É rápido (assíncrono), gera documentação automática (Swagger UI) e força boas práticas de tipagem.
- **Uvicorn**: O servidor ASGI que _roda_ o FastAPI. O FastAPI constrói a aplicação, o Uvicorn a serve para o mundo.
- **SQLAlchemy**: O ORM (Object Relational Mapper). Permite interagir com o banco de dados usando classes Python em vez de escrever SQL puro na mão.
- **Pydantic**: Biblioteca de validação de dados. Garante que se o front-end mandar um "preço" como texto, a API rejeite ou converta automaticamente antes de chegar na sua lógica.
- **Python-Jose**: Biblioteca para criar e ler tokens JWT.
- **Passlib (com Bcrypt)**: Padrão ouro para segurança de senhas. Ele aplica o hash (embaralha a senha) de forma lenta propositalmente para evitar ataques de força bruta.

---

## 5. Fluxo de Register (SaaS)

Para permitir que empresas se cadastrem sozinhas:

1.  Criamos um endpoint público `/register`.
2.  Ele cria um `Tenant` com status "PENDING" e um usuário "ADMIN".
3.  Adicionamos uma trava no login: Se o tenant não for "ACTIVE", o login é bloqueado.
4.  Simulamos um fluxo de aprovação onde um "Super Admin" ativa o tenant, liberando o acesso.

Isso demonstra como sistemas reais lidam com onboarding e compliance de novos clientes.
