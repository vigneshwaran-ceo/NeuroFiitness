# How to Delete Users

I have created a script `delete_user.js` in the `server` directory to help you remove users easily.

## Steps:
1.  Open your terminal.
2.  Navigate to the server directory:
    ```bash
    cd server
    ```
3.  Run the script followed by the **username** you want to delete:
    ```bash
    node delete_user.js "username_here"
    ```

### Example:
To delete the user named **Jack**:
```bash
node delete_user.js Jack
```

The script will:
- Check if the user exists.
- Delete them if found.
- Confirm the deletion.
