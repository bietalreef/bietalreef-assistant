-- Bietalreef Assistant Database Schema

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY,
    conversation_id UUID NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    INDEX idx_conversation_id (conversation_id),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
);

-- Create executions table
CREATE TABLE IF NOT EXISTS executions (
    id UUID PRIMARY KEY,
    command TEXT NOT NULL,
    host VARCHAR(255) NOT NULL,
    user VARCHAR(255) NOT NULL,
    stdout TEXT,
    stderr TEXT,
    exit_code INTEGER,
    executed_at TIMESTAMP NOT NULL DEFAULT NOW(),
    INDEX idx_executed_at (executed_at),
    INDEX idx_host (host)
);

-- Create conversations summary view
CREATE OR REPLACE VIEW conversation_summary AS
SELECT 
    conversation_id,
    user_id,
    MIN(created_at) as started_at,
    MAX(created_at) as last_message_at,
    COUNT(*) as message_count,
    COUNT(CASE WHEN role = 'user' THEN 1 END) as user_messages,
    COUNT(CASE WHEN role = 'assistant' THEN 1 END) as assistant_messages
FROM messages
GROUP BY conversation_id, user_id;

-- Create execution stats view
CREATE OR REPLACE VIEW execution_stats AS
SELECT 
    host,
    user,
    COUNT(*) as total_executions,
    COUNT(CASE WHEN exit_code = 0 THEN 1 END) as successful_executions,
    COUNT(CASE WHEN exit_code != 0 THEN 1 END) as failed_executions,
    MAX(executed_at) as last_execution
FROM executions
GROUP BY host, user;

-- Insert sample system prompt (optional)
-- INSERT INTO messages (id, conversation_id, user_id, role, content, created_at)
-- VALUES (
--     gen_random_uuid(),
--     gen_random_uuid(),
--     'system',
--     'system',
--     'أنت "الوكيل الشخصي الإماراتي" لمنصة بيت الريف. اللهجة الإماراتية، خدمة العملاء، استشارات البناء والتشطيب.',
--     NOW()
-- );

-- Grant permissions (adjust as needed)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON messages TO bietalreef_user;
-- GRANT SELECT, INSERT ON executions TO bietalreef_admin;
