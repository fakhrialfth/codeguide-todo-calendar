flowchart LR
    Start[Start]
    Start --> CheckAuth{Is user authenticated?}
    CheckAuth -->|Yes| Dashboard[Dashboard]
    CheckAuth -->|No| Login[Login Page]
    Login -->|Success| Dashboard
    Dashboard --> TodoListView[Todo List View]
    Dashboard --> CalendarView[Calendar View]
    TodoListView --> AddTodo[Add Todo]
    AddTodo --> CreateAPI[Call Create Todo API]
    CreateAPI --> DB[Database]
    DB --> CreateAPI
    CreateAPI --> TodoListView
    TodoListView --> EditTodo[Edit Todo]
    EditTodo --> UpdateAPI[Call Update Todo API]
    UpdateAPI --> DB
    DB --> UpdateAPI
    UpdateAPI --> TodoListView
    TodoListView --> DeleteTodo[Delete Todo]
    DeleteTodo --> DeleteAPI[Call Delete Todo API]
    DeleteAPI --> DB
    DB --> DeleteAPI
    DeleteAPI --> TodoListView
    CalendarView --> FetchAPI[Call Fetch Todos API]
    FetchAPI --> DB
    DB --> FetchAPI
    FetchAPI --> CalendarView