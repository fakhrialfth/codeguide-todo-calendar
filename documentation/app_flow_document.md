# App Flow Document

## Onboarding and Sign-In/Sign-Up
A brand-new user arrives at the application’s landing page by typing the site address or following a shared link. On the landing page, they see a clear invitation to either sign in or sign up. When they choose to create a new account, a simple form asks for their email address, a password, and a confirmation of that password. After they submit the form, the system validates the email format and password strength. If everything checks out, the application creates the account, logs the user in automatically, and redirects them to the main dashboard.

If the user already has an account, they click on the sign-in link to open the login form. Here they enter their email and password. If their credentials match, they are taken directly to the dashboard. If they enter a wrong password or an unregistered email, a clear error message appears under the form field and prompts them to try again.

On the login form, a “Forgot Password” link sits below the password input. Clicking it opens a dedicated password recovery page where the user types their email and submits. The app sends a reset link to that address. When the user follows the link from their email, they arrive at a secure page to set a new password. After choosing a new password and confirming it, the user is redirected back to the login page to sign in with their updated credentials.

The option to sign out is available in every protected part of the app. By clicking their user avatar or a dedicated “Log Out” button in the header, the user ends their session and returns to the landing page.

## Main Dashboard or Home Page
Immediately after signing in, the user lands on the main dashboard at the `/dashboard` route. The layout features a top navigation bar that includes the application logo on the left, two main links labeled “Todo List” and “Calendar,” and the user avatar on the right. The avatar opens a small menu with links to Profile Settings and Log Out. Below the navigation bar, the screen is divided into a sidebar and a central content area. The sidebar shows the same two links and highlights whichever page is active.

The default view on the dashboard is the Todo List. It displays each todo as a card showing its content, a checkbox for marking completion, and icons to edit or delete. Above the list, an “Add Todo” button sits in the header of the content area. Clicking this button opens a modal dialog for creating a new todo. The entire page loads user-specific data from the server using Next.js Server Components for fast initial rendering and switches to Client Components for interactive elements like the checkbox and dialogs.

## Detailed Feature Flows and Page Transitions
When the user views their todo list, the application fetches all todos belonging to their account from the database and renders them in order. If there are no todos yet, a friendly message in place of the list invites the user to add their first item. Scrolling down brings older todos into view, and lazy loading ensures smooth performance.

To add a new todo, the user clicks the “Add Todo” button, which opens a dialog containing a form built with react-hook-form. The form asks for the todo content and an optional due date. After the user fills in one or both fields and clicks “Save,” a server action runs that creates the new todo record in the database. While the request is processing, a loading indicator appears on the save button. Once complete, the dialog closes, and the new todo card animates into the list.

Editing a todo works similarly. The user hovers over a todo card and clicks the edit icon. A dialog opens with the existing content and due date already filled in. The user makes changes and saves. The server action updates that record, the dialog closes, and the card instantaneously reflects the new values.

To delete a todo, the user clicks the trash icon on a card. A confirmation dialog asks them to confirm or cancel. If they confirm, a server action removes the record from the database. The card then smoothly fades out of the list.

Switching to the calendar view is as simple as clicking the “Calendar” link in the navigation bar or sidebar. That link points to `/dashboard/calendar`. On this page, the app fetches todos that include a due date and passes them to the Calendar component from the UI library. Dates with one or more todos show a dot or highlight. Clicking on a date opens a popup listing todos due that day, and each item in that popup can be clicked to open the edit dialog for fast adjustments.

Navigating between the Todo List and Calendar pages does not trigger a full page reload. The shared dashboard layout and navigation bar remain visible and only the main content area swaps out, ensuring a seamless transition.

## Settings and Account Management
The user accesses their account settings by clicking their avatar in the top navigation bar and selecting “Profile Settings.” The settings page loads with a form showing their current name and email address. They can edit these fields and submit changes. Below the profile information, a section labeled “Security” offers a change password feature. The user enters their current password, a new password, and a confirmation. Upon saving, the app updates their credentials and displays a success message.

If the user wants to configure notifications, a notifications section offers simple toggles for email alerts on new todos or reminders for due dates. After flipping switches, the user clicks “Save Preferences” to update their settings. A toast message confirms the changes.

At the bottom of the settings page, a “Back to Dashboard” link returns the user to their Todo List view in the main dashboard flow.

## Error States and Alternate Paths
If the user submits any form with invalid data—such as a blank todo content, an improperly formatted email, or a password that is too short—an inline validation message appears next to the offending field. Users must correct the error before they can successfully submit again. During any server operation, if connectivity fails or the server returns an error, a banner or toast message informs the user that something went wrong and suggests possible next steps, such as checking the internet connection or retrying.

If the user’s session expires or they attempt to open a protected route without being signed in, the application automatically redirects them to the login page. After signing back in, they return to the page they were trying to access. In the calendar view, if there are no todos with due dates, a friendly message explains that no dates are marked and invites the user to add dates on the todo list page.

## Conclusion and Overall App Journey
From the moment a new user lands on the app, they follow a clear path to sign up, verify their credentials, and arrive at a rich dashboard experience. They build and manage their todo list through intuitive dialogs, marking tasks complete or editing them with minimal clicks. A dedicated calendar view gives them a visual timeline of upcoming tasks. All the while, they can update their profile and security settings and recover a lost password if needed. Error messages guide them gently through any hiccup, and toast notifications celebrate each success. This flow ensures that managing todos and tracking them on a calendar becomes an efficient, pleasant daily routine.