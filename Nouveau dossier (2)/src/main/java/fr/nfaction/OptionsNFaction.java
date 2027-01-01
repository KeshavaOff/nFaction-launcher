package fr.nfaction;

import static net.minecraft.client.settings.GameSettings.Options.*;

import net.minecraft.client.audio.SoundCategory;
import net.minecraft.client.gui.*;
import net.minecraft.client.resources.I18n;
import net.minecraft.client.settings.GameSettings;
import net.minecraft.util.ResourceLocation;
import org.lwjgl.opengl.GL11;

public class OptionsNFaction extends GuiScreen {
    private static final String[] ONGLETS = {"G\u00e9n\u00e9ral", "Vid\u00e9o", "Son", "Discussion", "Contr\u00f4les", "Langue", "Packs"};
    private static final GameSettings.Options[][] REGLAGES = {
        {FOV, DIFFICULTY, SENSITIVITY, INVERT_MOUSE, TOUCHSCREEN},
        {GRAPHICS, RENDER_DISTANCE, AMBIENT_OCCLUSION, FRAMERATE_LIMIT, ANAGLYPH, VIEW_BOBBING, GUI_SCALE, GAMMA,
            RENDER_CLOUDS, USE_FULLSCREEN, PARTICLES, MIPMAP_LEVELS, ADVANCED_OPENGL, ANISOTROPIC_FILTERING, ENABLE_VSYNC},
        {},
        {CHAT_VISIBILITY, CHAT_COLOR, CHAT_LINKS, CHAT_LINKS_PROMPT, CHAT_OPACITY, CHAT_SCALE,
            CHAT_HEIGHT_FOCUSED, CHAT_HEIGHT_UNFOCUSED, CHAT_WIDTH, SHOW_CAPE}
    };
    private final GuiScreen parent;
    private int onglet = 1;

    public OptionsNFaction(GuiScreen parent) {
        this.parent = parent;
    }

    private int gauche() { return Math.max(8, width / 2 - 240); }
    private int largeur() { return width - 2 * gauche(); }

    @Override
    @SuppressWarnings("unchecked")
    public void initGui() {
        buttonList.clear();
        int x = gauche() + 8, y = 34;
        for (int i = 0; i < ONGLETS.length; i++) {
            buttonList.add(bouton(i, x, y + i * 22, 90, ONGLETS[i], i == onglet));
        }
        int col = (largeur() - 114) / 2;
        int nombre = onglet == 2 ? SoundCategory.values().length : REGLAGES[onglet].length;
        for (int i = 0; i < nombre; i++) {
            buttonList.add(bouton(100 + i, x + 96 + (i % 2) * (col + 4), y + (i / 2) * 20, col, texte(i), false));
        }
        buttonList.add(bouton(50, width - gauche() - 176, height - 30, 80, "Retour", false));
        buttonList.add(bouton(51, width - gauche() - 90, height - 30, 80, "Appliquer", true));
    }

    private GuiButton bouton(int id, int x, int y, int w, String texte, boolean actif) {
        MenuNFaction.Bouton b = new MenuNFaction.Bouton(id, x, y, texte, actif);
        b.width = w;
        b.height = 18;
        return b;
    }

    private String texte(int i) {
        String t;
        if (onglet == 2) {
            SoundCategory c = SoundCategory.values()[i];
            t = I18n.format("soundCategory." + c.getCategoryName()) + " : "
                    + Math.round(mc.gameSettings.getSoundLevel(c) * 100) + " %";
        } else {
            t = mc.gameSettings.getKeyBinding(REGLAGES[onglet][i]);
        }
        return fontRendererObj.trimStringToWidth(t, (largeur() - 114) / 2 - 6);
    }

    @Override
    protected void actionPerformed(GuiButton b) {
        GameSettings s = mc.gameSettings;
        if (b.id == 50 || b.id == 51) {
            s.saveOptions();
            mc.displayGuiScreen(parent);
        } else if (b.id == 4) {
            mc.displayGuiScreen(new GuiControls(this, s));
        } else if (b.id == 5) {
            mc.displayGuiScreen(new GuiLanguage(this, s, mc.getLanguageManager()));
        } else if (b.id == 6) {
            mc.displayGuiScreen(new GuiScreenResourcePacks(this));
        } else if (b.id < 50) {
            onglet = b.id;
            initGui();
        } else if (onglet == 2) {
            SoundCategory c = SoundCategory.values()[b.id - 100];
            s.setSoundLevel(c, suivant(s.getSoundLevel(c)));
            b.displayString = texte(b.id - 100);
        } else {
            GameSettings.Options o = REGLAGES[onglet][b.id - 100];
            if (o.getEnumFloat()) {
                s.setOptionFloatValue(o, o.denormalizeValue(suivant(o.normalizeValue(s.getOptionFloatValue(o)))));
            } else {
                s.setOptionValue(o, 1);
            }
            b.displayString = texte(b.id - 100);
            if (o == GUI_SCALE) {
                ScaledResolution r = new ScaledResolution(mc, mc.displayWidth, mc.displayHeight);
                setWorldAndResolution(mc, r.getScaledWidth(), r.getScaledHeight());
            }
        }
    }

    private static float suivant(float v) {
        return v >= 0.999F ? 0F : Math.min(1F, v + 0.1F);
    }

    @Override
    public void drawScreen(int mouseX, int mouseY, float ticks) {
        if (mc.theWorld == null) {
            mc.getTextureManager().bindTexture(new ResourceLocation("nfaction", "textures/fond.png"));
            GL11.glColor4f(1F, 1F, 1F, 1F);
            func_146110_a(0, 0, 0F, 0F, width, height, width, height);
        } else {
            drawDefaultBackground();
        }
        drawRect(gauche(), 6, width - gauche(), height - 6, 0xEE100B0D);
        fontRendererObj.drawString("Options", gauche() + 10, 16, 0xFF5A47);
        super.drawScreen(mouseX, mouseY, ticks);
    }
}
