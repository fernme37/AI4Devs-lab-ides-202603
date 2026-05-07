# Ticket 1

    Database model and migration

## Goal

    Create a database model using prisma ORM, update "backend\prisma\schema.prisma" schema to add a model for a candidate in this Applicant Tracking System (ATS) and generate and launch a PostgreSQL migration.

## Tech Stack 
    - Prisma ORM
    - PostgreSQL
    - Docker

## Context

    The neccessary fields for a candidate are:
        - Id
        - Name
        - LastName
        - Email
        - Phone Number
        - Address
        - Education (relationship table)
        - Work experience
        - Document (relationship table)
        - CreatedBy (user id)

    Field for Education table:
        - Id
        - CandidateId
        - Education description

    Field for Document table:
        - Id
        - CandidateId
        - FileName
        - File
        - CreatedBy (user id)

## Output
    - Update the prismal schema
    - Create a "database" directory and create the migration file(s)
    - Execute the migration over the database inside the docker container, docker params are in "docker-compose.yml" and database connection params are in "backend\.env".

## Considerations
    - Id fields must be primary keys, large numbers (long or similar) and autoincremental.
    - For the text fields considarate an appropriate size.
    - Generate the neccessary foreign keys.
    - Add into User table, a default record with the data: Email -> "user@correo.com", Name -> "Usuario Default", Password -> 123456 (but saved in hashed form according with the hash method in the backend)

Ask me for any additional information that you believes is lacking and important.

Extend the WorExperience model as suggests.



# Ticket 2

    Develop the neccessary backend (API) to support the candidate management.

## Goal

    Create a Controller-Service-Repository or similar structure to support the candidate management (CRUD) and all relationship tables with all the standards and best practices.

## Tech Stack 
    - Prisma ORM
    - PostgreSQL
    - Docker
    - Typescript
    - Node.js
    - Jest
    - Swagger

## Context

    The fields are diverse, so must validate all with the appropriate validations like email format, required fields, size to assure a correct information is saved.
    Secure all the endpoints/API to only authenticated users, add login/logout service and endpoints with the most suitable libraries for this project.
    Manage user sessions and every operation that needs to save the creator user save it with the user in session.

## Output

    Generate the neccesary files and directory structure based in the tech stack and the current structure and tecnologies of the project.

## Considerations

    Add documentation to all generated class and files and generate tests to all services, endpoints, etc.
    The system must control the errors may ocurre, have a exception and error management and return suitable messages to the users.

Ask me for any additional information that you believes is lacking and important.

# Ticket 3

    Develop the neccessary frontend to support the candidate management with an elegant design but not boring.

## Goal

    Create a initial dashboard that visualize the candidates registered in the system and a way to add new candidates ( a form to capture the candidate information). All the pages must be responsive and friendly to support different devices and web browsers.

## Tech Stack 
    - React
    - Typescript
    - Node.js
    - Jest
    - HTML
    - CSS (Tailwind)

## Context

    The access to the dashboard of candidates is granted only a logged users so the form to capture the data of a new candidate too. The login page must be presented in the start of the application or when intents to access to any page if necessary edit or replace the App.tsx (initial access point).

    ### Dashboard with a view table of the candidates

        Title:
            - ATS Candidates (centered, bold and font size adecuated to a good UX)
        View table columns:
            - Id
            - Name
            - LastName
            - Email
            - Phone Number
            - Address
            - CreatedBy (user name)
            - Actions (with a Edit button to update the candidate of the current row)

        The view table must have an elegant design but not too boring

        Buttons:
            - Add New Candidate (placed above the view table), this button must navigate to the form/page to capture the information or data of a new candidate.

    ### Candidate form (to capture or update candidates)

        The form to enter candidate data must be a modal window with the following characteristics:

        - Title ("New Candidate" if is a new capture or "Edit Candidate", centered, bold and font size adecuated to a   good UX)

        - General data section with the general fields must be ordered in a 3 column system, responsive:
            - Name
            - LastName
            - Email
            - Phone Number
            - Address
            - CreatedBy (user name)

        - Documents section (view table):
            - The form page of the candidate must have a section to add and remove documents/attachments like a CV (resume)
            - When a document is upload must send the fileanme and the file (body) to the API 

        - Education section (view table):
             - The form page of the candidate must have a section to add and remove education information 

        - Work experience section (view table):
             - The form page of the candidate must have a section to add and remove work experience information with the data company, start date, end date, description and use the correspondind API endpoint

        - Cancel button (close the modal window and show or return to the dashboard)
        - Save button (must validate the input data in the browser, if the validation is passed then save the data to the server using the API of the backend, if the operation is successful close the modal window and show or return to the dashboard, otherwise show the message error in a visual notification)

## Output

    Generate the neccesary files and directory structure based in the tech stack and the current structure and tecnologies of the project under the frontend directory.

## Considerations

    Add documentation to all generated class and files and generate tests to all classes, methods, etc.
    The input validation of the candidate's data must be investigated from the backend API and database (required, length, etc).
    The system must control the errors may ocurre, have a exception and error management and return suitable messages to the users, errors from the server/API or errors of the frontend application.

Ask me for any additional information that you believes is lacking and important.