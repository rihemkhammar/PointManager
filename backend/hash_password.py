from werkzeug.security import generate_password_hash

password = "123456"
hashed = generate_password_hash(password)

print(hashed)
#123456
#admin123
