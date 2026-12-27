# Промпты для Gemini

## Фигуры

Шесть фигур в ряд, порядок строго такой: пешка, конь, слон, ладья, ферзь, король. Режет картинку `tools/cut.py`, облики перекрашивает `tools/skins.py`.

### Светлые

```
Sprite sheet of six cartoon chess fighters for a mobile game, one horizontal row, full body, evenly spaced with wide empty gaps, nothing overlapping. Exact order left to right: pawn, knight, bishop, rook, queen, king.
MOST IMPORTANT: every character must be recognizable by its black silhouette alone at 40 pixels. Six completely different body shapes:
1. Pawn: smallest, a round ball head with no hat, simple short body, cute recruit.
2. Knight: a real horse head and neck with a big mane, chest armor, body leaning forward.
3. Bishop: an ELEPHANT, huge ears spread wide, long raised trunk, short tusks, round belly. Not a human, no tall hat.
4. Rook: a square castle tower with wide battlements, thick stone arms, widest and heaviest, angry face on the stones.
5. Queen: slim tall woman, very wide triangular gown, long flowing hair, thin spiky crown with round balls.
6. King: broad-shouldered bearded man, huge crown with a big cross on top, wide cape spread to both sides.
Style: thick dark outline, bold simple shapes, few small details, soft cel shading. Ivory white bodies with red and gold accents. Each stands on a round chess base. All face slightly to the right, open empty hand at waist height on the right side, no weapons.
Background: flat pure green #00FF00, no shadows, no floor, no text, no green anywhere on the characters. Wide 16:9 image.
```

### Тёмные

Приложить готовую картинку со светлыми.

```
Redraw exactly these six characters: same poses, same silhouettes, same order, same size and positions. Change only the colors: dark plum purple bodies, gold trim, glowing violet eyes. Keep the thick dark outline and the flat pure green #00FF00 background. No text, no shadows.
```

## Обои

```
Seamless repeating wallpaper pattern tile, square 1:1, 1024x1024. Left edge continues perfectly into the right edge, top edge into the bottom edge. Theme: royal crowns, small gems and ribbons scattered evenly. Rich hand-painted cartoon game style, dark deep purple background, elements only slightly lighter than the background, low contrast, calm, no focal point, no bright spots, no frame, no border, no text. White text must stay readable on top of it.
```

Другие темы вместо `royal crowns, small gems and ribbons` и `deep purple`:

- `dragons, flames and scales`, `dark red`
- `planets, stars and rockets`, `dark navy blue`
- `castles, flags and swords`, `dark brown`
