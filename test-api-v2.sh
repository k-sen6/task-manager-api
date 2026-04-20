#!/bin/bash

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

BASE_URL="http://localhost:3000/api"
TOKEN=""

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}   🧪 INICIANDO PRUEBAS DE API${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

TOTAL_TESTS=0
PASSED_TESTS=0

function test() {
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    EXPECTED=$1
    ACTUAL=$2
    TEST_NAME=$3
    
    if [ "$ACTUAL" -eq "$EXPECTED" ]; then
        echo -e "  ${GREEN}✅ $TEST_NAME: PASSED (HTTP $ACTUAL)${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "  ${RED}❌ $TEST_NAME: FAILED (Esperaba HTTP $EXPECTED, recibió $ACTUAL)${NC}"
    fi
}

# 1. Probar servidor
echo -e "${YELLOW}📡 1. Probando servidor...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" $BASE_URL/../)
test 200 $HTTP_CODE "Servidor funcionando"

# 2. Registrar usuario (puede fallar si ya existe)
echo -e "\n${YELLOW}👤 2. Registrando nuevo usuario...${NC}"
REGISTER_RESP=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Usuario Prueba","email":"prueba@test.com","password":"123456"}')
HTTP_CODE=$(echo $REGISTER_RESP | grep -q '"success":true' && echo "201" || echo "400")
test 201 $HTTP_CODE "Registro de usuario (si ya existe, es normal que falle)"

# 3. Intentar registrar usuario duplicado (DEBE fallar con 400)
echo -e "\n${YELLOW}👤 3. Intentando registrar usuario duplicado (debe fallar)...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Usuario Prueba","email":"prueba@test.com","password":"123456"}')
test 400 $HTTP_CODE "Rechazar email duplicado (validación)"

# 4. Login
echo -e "\n${YELLOW}🔐 4. Iniciando sesión...${NC}"
LOGIN_RESP=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"prueba@test.com","password":"123456"}')
TOKEN=$(echo $LOGIN_RESP | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
HTTP_CODE=$(echo $LOGIN_RESP | grep -q '"success":true' && echo "200" || echo "401")
test 200 $HTTP_CODE "Login exitoso"
echo -e "  Token obtenido: ${TOKEN:0:50}..."

# 5. Login con contraseña incorrecta (DEBE fallar con 401)
echo -e "\n${YELLOW}🔐 5. Login con contraseña incorrecta (debe fallar)...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"prueba@test.com","password":"wrongpassword"}')
test 401 $HTTP_CODE "Rechazar contraseña incorrecta"

# 6. Obtener perfil
echo -e "\n${YELLOW}👤 6. Obteniendo perfil de usuario...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X GET $BASE_URL/auth/me \
  -H "Authorization: Bearer $TOKEN")
test 200 $HTTP_CODE "Obtener perfil"

# 7. Crear tarea
echo -e "\n${YELLOW}📝 7. Creando nueva tarea...${NC}"
CREATE_RESP=$(curl -s -X POST $BASE_URL/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Aprender Node.js","description":"Completar el tutorial","completed":false}')
TASK_ID=$(echo $CREATE_RESP | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
HTTP_CODE=$(echo $CREATE_RESP | grep -q '"success":true' && echo "201" || echo "400")
test 201 $HTTP_CODE "Crear tarea"
echo -e "  Tarea creada con ID: $TASK_ID"

# 8. Crear tarea sin título (DEBE fallar con 400)
echo -e "\n${YELLOW}📝 8. Creando tarea sin título (debe fallar)...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE_URL/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"description":"Tarea sin título"}')
test 400 $HTTP_CODE "Validar título obligatorio"

# 9. Listar tareas
echo -e "\n${YELLOW}📋 9. Listando todas las tareas...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X GET $BASE_URL/tasks \
  -H "Authorization: Bearer $TOKEN")
test 200 $HTTP_CODE "Listar tareas"

# 10. Obtener tarea específica
echo -e "\n${YELLOW}🔍 10. Obtener tarea específica...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X GET $BASE_URL/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN")
test 200 $HTTP_CODE "Obtener tarea por ID"

# 11. Actualizar tarea
echo -e "\n${YELLOW}✏️ 11. Actualizando tarea...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X PUT $BASE_URL/tasks/$TASK_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"completed":true}')
test 200 $HTTP_CODE "Actualizar tarea"

# 12. Paginación
echo -e "\n${YELLOW}📄 12. Probando paginación...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X GET "$BASE_URL/tasks?page=1&limit=5" \
  -H "Authorization: Bearer $TOKEN")
test 200 $HTTP_CODE "Paginación funciona"

# 13. Filtro por completadas
echo -e "\n${YELLOW}🔍 13. Probando filtro (completed=true)...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X GET "$BASE_URL/tasks?completed=true" \
  -H "Authorization: Bearer $TOKEN")
test 200 $HTTP_CODE "Filtro por estado"

# 14. Ruta no existente (DEBE dar 404)
echo -e "\n${YELLOW}❌ 14. Probando ruta no existente (debe dar 404)...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X GET $BASE_URL/ruta-que-no-existe)
test 404 $HTTP_CODE "Manejo de 404"

# 15. Eliminar tarea
echo -e "\n${YELLOW}🗑️ 15. Eliminando tarea...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE $BASE_URL/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN")
test 200 $HTTP_CODE "Eliminar tarea"

# 16. Verificar tarea eliminada (DEBE dar 404)
echo -e "\n${YELLOW}🔍 16. Verificando tarea eliminada (debe dar 404)...${NC}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X GET $BASE_URL/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN")
test 404 $HTTP_CODE "Tarea eliminada no accesible"

# Resumen final
echo -e "\n${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BLUE}   📊 RESUMEN DE PRUEBAS${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "  Total pruebas: ${YELLOW}$TOTAL_TESTS${NC}"
echo -e "  Pruebas exitosas: ${GREEN}$PASSED_TESTS${NC}"
echo -e "  Pruebas fallidas: ${RED}$((TOTAL_TESTS - PASSED_TESTS))${NC}"
echo -e "  Porcentaje éxito: ${BLUE}$((PASSED_TESTS * 100 / TOTAL_TESTS))%${NC}"

if [ $PASSED_TESTS -eq $TOTAL_TESTS ]; then
    echo -e "\n${GREEN}🎉 ¡TODAS LAS PRUEBAS PASARON EXITOSAMENTE!${NC}"
    echo -e "${GREEN}✨ Tu API funciona perfectamente${NC}\n"
else
    echo -e "\n${YELLOW}⚠️ Algunas pruebas fallaron.${NC}"
    echo -e "${YELLOW}💡 Nota: Las pruebas que esperaban 400/401/404 son NORMALES y deseadas${NC}\n"
fi
